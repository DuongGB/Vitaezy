package com.vitaezy.common.ratelimit;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/**
 * AOP Aspect intercepting methods annotated with {@link RateLimit}.
 */
@Slf4j
@Aspect
@Component
@RequiredArgsConstructor
public class RateLimitAspect {

    private final RateLimiterService rateLimiterService;

    @Around("@annotation(rateLimit)")
    public Object enforceRateLimit(ProceedingJoinPoint joinPoint, RateLimit rateLimit) throws Throwable {
        ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        HttpServletRequest request = attributes != null ? attributes.getRequest() : null;

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isAuthenticated = auth != null && auth.isAuthenticated() && !(auth instanceof AnonymousAuthenticationToken);

        String rateKey;
        int limit;

        if (isAuthenticated) {
            String principalIdentifier = auth.getName();
            rateKey = rateLimit.key() + ":user:" + principalIdentifier;
            limit = rateLimit.authLimit();
        } else {
            String clientIp = ClientIpResolver.getClientIp(request);
            rateKey = rateLimit.key() + ":ip:" + clientIp;
            limit = rateLimit.guestLimit();
        }

        boolean allowed = rateLimiterService.tryAcquire(rateKey, limit, rateLimit.durationSeconds());
        if (!allowed) {
            log.warn("Rate limit exceeded for key '{}' (limit: {}, duration: {}s)", rateKey, limit, rateLimit.durationSeconds());
            throw new RateLimitExceededException(
                    "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau " + rateLimit.durationSeconds() + " giây.",
                    rateLimit.durationSeconds()
            );
        }

        return joinPoint.proceed();
    }
}
