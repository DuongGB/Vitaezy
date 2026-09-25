package com.vitaezy.common.ratelimit;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Service that handles request rate limiting using Redis, with an in-memory fallback.
 */
@Slf4j
@Service
public class RateLimiterService {

    private static final String REDIS_PREFIX = "ratelimit:";
    private final StringRedisTemplate stringRedisTemplate;
    private final Map<String, InMemoryBucket> inMemoryBuckets = new ConcurrentHashMap<>();

    public RateLimiterService(ObjectProvider<StringRedisTemplate> redisTemplateProvider) {
        this.stringRedisTemplate = redisTemplateProvider.getIfAvailable();
        if (this.stringRedisTemplate != null) {
            log.info("RateLimiterService initialized with Redis support.");
        } else {
            log.info("RateLimiterService initialized with In-Memory fallback (Redis unavailable).");
        }
    }

    /**
     * Checks if a request is allowed under the rate limit.
     *
     * @param key unique identifier (e.g. action + IP or user ID)
     * @param limit maximum allowed requests
     * @param durationSeconds time window in seconds
     * @return true if the request is permitted, false if rate limit exceeded
     */
    public boolean tryAcquire(String key, int limit, int durationSeconds) {
        if (stringRedisTemplate != null) {
            try {
                String redisKey = REDIS_PREFIX + key;
                Long count = stringRedisTemplate.opsForValue().increment(redisKey);
                if (count != null && count == 1) {
                    stringRedisTemplate.expire(redisKey, Duration.ofSeconds(durationSeconds));
                }
                return count != null && count <= limit;
            } catch (Exception ex) {
                log.warn("Redis error during rate limiting for key '{}': {}. Falling back to in-memory.", key, ex.getMessage());
                return tryAcquireInMemory(key, limit, durationSeconds);
            }
        }

        return tryAcquireInMemory(key, limit, durationSeconds);
    }

    private synchronized boolean tryAcquireInMemory(String key, int limit, int durationSeconds) {
        Instant now = Instant.now();
        InMemoryBucket bucket = inMemoryBuckets.get(key);

        if (bucket == null || now.isAfter(bucket.windowStart().plusSeconds(durationSeconds))) {
            inMemoryBuckets.put(key, new InMemoryBucket(new AtomicInteger(1), now));
            return true;
        }

        return bucket.counter().incrementAndGet() <= limit;
    }

    private record InMemoryBucket(AtomicInteger counter, Instant windowStart) {}
}
