package com.vitaezy.common.ratelimit;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Annotation to enforce rate limiting on controller methods.
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface RateLimit {

    /**
     * Unique key prefix for this rate limit bucket.
     */
    String key() default "default";

    /**
     * Maximum allowed requests for guest (unauthenticated) users within durationSeconds.
     */
    int guestLimit() default 5;

    /**
     * Maximum allowed requests for authenticated users within durationSeconds.
     */
    int authLimit() default 15;

    /**
     * Time window in seconds for the rate limit. Default is 60 seconds (1 minute).
     */
    int durationSeconds() default 60;
}
