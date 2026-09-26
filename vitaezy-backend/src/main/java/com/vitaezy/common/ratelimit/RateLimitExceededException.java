package com.vitaezy.common.ratelimit;

import lombok.Getter;

/**
 * Exception thrown when a client exceeds the allowed request rate.
 */
@Getter
public class RateLimitExceededException extends RuntimeException {

    private final long retryAfterSeconds;

    public RateLimitExceededException(String message, long retryAfterSeconds) {
        super(message);
        this.retryAfterSeconds = retryAfterSeconds;
    }
}
