package com.vitaezy.common.ratelimit;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.data.redis.core.StringRedisTemplate;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class RateLimiterServiceTest {

    @Test
    @DisplayName("In-Memory fallback: permits requests up to limit and rejects exceeding requests")
    void testInMemoryRateLimiting() {
        @SuppressWarnings("unchecked")
        ObjectProvider<StringRedisTemplate> emptyProvider = mock(ObjectProvider.class);
        when(emptyProvider.getIfAvailable()).thenReturn(null);

        RateLimiterService rateLimiterService = new RateLimiterService(emptyProvider);

        String testKey = "test_ip_127.0.0.1";
        int limit = 3;
        int durationSeconds = 60;

        assertTrue(rateLimiterService.tryAcquire(testKey, limit, durationSeconds), "1st request should be allowed");
        assertTrue(rateLimiterService.tryAcquire(testKey, limit, durationSeconds), "2nd request should be allowed");
        assertTrue(rateLimiterService.tryAcquire(testKey, limit, durationSeconds), "3rd request should be allowed");
        assertFalse(rateLimiterService.tryAcquire(testKey, limit, durationSeconds), "4th request should be blocked (limit=3)");
    }

    @Test
    @DisplayName("In-Memory fallback: independent keys do not block each other")
    void testIndependentKeys() {
        @SuppressWarnings("unchecked")
        ObjectProvider<StringRedisTemplate> emptyProvider = mock(ObjectProvider.class);
        when(emptyProvider.getIfAvailable()).thenReturn(null);

        RateLimiterService rateLimiterService = new RateLimiterService(emptyProvider);

        String keyA = "ip_192.168.1.1";
        String keyB = "ip_192.168.1.2";

        assertTrue(rateLimiterService.tryAcquire(keyA, 1, 60));
        assertFalse(rateLimiterService.tryAcquire(keyA, 1, 60), "keyA should be blocked");

        assertTrue(rateLimiterService.tryAcquire(keyB, 1, 60), "keyB should still be allowed");
    }
}
