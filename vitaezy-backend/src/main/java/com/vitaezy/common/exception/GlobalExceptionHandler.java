package com.vitaezy.common.exception;

import com.vitaezy.common.ai.client.AiProviderExhaustedException;
import com.vitaezy.common.util.Translator;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.net.URI;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    private final Translator translator;

    public GlobalExceptionHandler(Translator translator) {
        this.translator = translator;
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ProblemDetail handleNoResourceFoundException(NoResourceFoundException ex) {
        log.warn("Resource or endpoint not found: {}", ex.getResourcePath());
        String title = translator.toLocale("error.resource_not_found");
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.NOT_FOUND,
                "Không tìm thấy tài nguyên hoặc endpoint yêu cầu: " + ex.getResourcePath()
        );
        problemDetail.setTitle(title);
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/not-found"));
        problemDetail.setProperty("timestamp", Instant.now());
        return problemDetail;
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ProblemDetail handleResourceNotFoundException(ResourceNotFoundException ex) {
        String title = translator.toLocale("error.resource_not_found");
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        problemDetail.setTitle(title);
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/not-found"));
        problemDetail.setProperty("timestamp", Instant.now());
        return problemDetail;
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidationExceptions(MethodArgumentNotValidException ex) {
        String title = translator.toLocale("error.bad_request");
        String detail = translator.toLocale("error.validation_failed");
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, detail);
        problemDetail.setTitle(title);
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/validation-error"));
        problemDetail.setProperty("timestamp", Instant.now());

        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });
        problemDetail.setProperty("errors", errors);
        return problemDetail;
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ProblemDetail handleAccessDeniedException(AccessDeniedException ex) {
        String title = translator.toLocale("error.forbidden");
        String detail = translator.toLocale("error.access_denied");
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.FORBIDDEN, detail);
        problemDetail.setTitle(title);
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/forbidden"));
        problemDetail.setProperty("timestamp", Instant.now());
        return problemDetail;
    }

    @ExceptionHandler(AuthenticationException.class)
    public ProblemDetail handleAuthenticationException(AuthenticationException ex) {
        String title = translator.toLocale("error.unauthorized");
        String detail = translator.toLocale("error.unauthorized");
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, detail);
        problemDetail.setTitle(title);
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/unauthorized"));
        problemDetail.setProperty("timestamp", Instant.now());
        return problemDetail;
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ProblemDetail handleIllegalArgumentException(IllegalArgumentException ex) {
        String title = translator.toLocale("error.bad_request");
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
        problemDetail.setTitle(title);
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/bad-request"));
        problemDetail.setProperty("timestamp", Instant.now());
        return problemDetail;
    }

    @ExceptionHandler(com.vitaezy.common.ratelimit.RateLimitExceededException.class)
    public ResponseEntity<ProblemDetail> handleRateLimitExceededException(com.vitaezy.common.ratelimit.RateLimitExceededException ex) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.TOO_MANY_REQUESTS,
                ex.getMessage()
        );
        problemDetail.setTitle("Quá nhiều yêu cầu");
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/rate-limit-exceeded"));
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setProperty("retryAfterSeconds", ex.getRetryAfterSeconds());

        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .header(HttpHeaders.RETRY_AFTER, String.valueOf(ex.getRetryAfterSeconds()))
                .body(problemDetail);
    }

    @ExceptionHandler(com.vitaezy.cvparser.exception.CvParsingException.class)
    public ProblemDetail handleCvParsingException(com.vitaezy.cvparser.exception.CvParsingException ex) {
        if (ex.getCause() instanceof AiProviderExhaustedException exhausted) {
            return handleAiProviderExhausted(exhausted);
        }

        Throwable cause = ex.getCause();
        String fullMsg = (cause != null && cause.getMessage() != null) ? cause.getMessage() : (ex.getMessage() != null ? ex.getMessage() : "");

        if (fullMsg.contains("429") || fullMsg.contains("quota") || fullMsg.contains("RESOURCE_EXHAUSTED")) {
            ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Đã vượt quá hạn mức yêu cầu của Google Gemini API (Rate Limit 429 / Quota Exceeded). Vui lòng thử lại sau 30-60 giây hoặc chuyển sang model gemini-2.0-flash."
            );
            problemDetail.setTitle("Hạn mức AI bị vượt quá");
            problemDetail.setType(URI.create("https://api.vitaezy.com/errors/ai-rate-limit-exceeded"));
            problemDetail.setProperty("timestamp", Instant.now());
            return problemDetail;
        }

        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.UNPROCESSABLE_ENTITY,
                "Không thể trích xuất thông tin CV: " + ex.getMessage()
        );
        problemDetail.setTitle("Lỗi phân tích CV");
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/cv-parsing-failed"));
        problemDetail.setProperty("timestamp", Instant.now());
        return problemDetail;
    }

    @ExceptionHandler(org.springframework.ai.retry.TransientAiException.class)
    public ProblemDetail handleTransientAiException(org.springframework.ai.retry.TransientAiException ex) {
        String rawMsg = ex.getMessage() != null ? ex.getMessage() : "";
        String userFriendlyMsg;
        HttpStatus status = HttpStatus.SERVICE_UNAVAILABLE;

        if (rawMsg.contains("503") || rawMsg.contains("high demand") || rawMsg.contains("UNAVAILABLE")) {
            userFriendlyMsg = "Mô hình Google Gemini đang quá tải tạm thời (503 High Demand). Vui lòng thử lại sau vài giây hoặc đổi mô hình sang gemini-2.0-flash.";
        } else if (rawMsg.contains("429") || rawMsg.contains("quota") || rawMsg.contains("RESOURCE_EXHAUSTED")) {
            userFriendlyMsg = "Đã vượt quá hạn mức yêu cầu của Google Gemini API (Rate Limit 429 / Quota Exceeded). Vui lòng thử lại sau 30-60 giây.";
            status = HttpStatus.TOO_MANY_REQUESTS;
        } else {
            userFriendlyMsg = "Dịch vụ AI tạm thời gián đoạn (" + (ex.getMessage() != null ? ex.getMessage() : "Transient Error") + "). Vui lòng thử lại.";
        }

        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(status, userFriendlyMsg);
        problemDetail.setTitle("Dịch vụ AI quá tải");
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/ai-temporarily-unavailable"));
        problemDetail.setProperty("timestamp", Instant.now());
        return problemDetail;
    }

    @ExceptionHandler(org.springframework.ai.retry.NonTransientAiException.class)
    public ProblemDetail handleNonTransientAiException(org.springframework.ai.retry.NonTransientAiException ex) {
        String rawMsg = ex.getMessage() != null ? ex.getMessage() : "";
        String userFriendlyMsg;
        HttpStatus status = HttpStatus.BAD_REQUEST;
        String typeSuffix = "ai-non-transient-error";
        String title = "Lỗi cấu hình AI";

        if (rawMsg.contains("401") || rawMsg.contains("API_KEY_INVALID") || rawMsg.contains("invalid API key")) {
            userFriendlyMsg = "GEMINI_API_KEY không hợp lệ hoặc đã hết hạn. Vui lòng kiểm tra lại cấu hình key trong file .env.";
        } else if (rawMsg.contains("429") || rawMsg.contains("quota") || rawMsg.contains("RESOURCE_EXHAUSTED")) {
            userFriendlyMsg = "Đã vượt quá hạn mức yêu cầu của Google Gemini API (Rate Limit 429 / Quota Exceeded). Vui lòng thử lại sau 30-60 giây hoặc chuyển sang model có hạn mức cao hơn (gemini-2.0-flash / gemini-1.5-flash).";
            status = HttpStatus.TOO_MANY_REQUESTS;
            title = "Hạn mức AI bị vượt quá";
            typeSuffix = "ai-rate-limit-exceeded";
        } else {
            userFriendlyMsg = "Yêu cầu AI không hợp lệ: " + ex.getMessage();
        }

        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(status, userFriendlyMsg);
        problemDetail.setTitle(title);
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/" + typeSuffix));
        problemDetail.setProperty("timestamp", Instant.now());
        return problemDetail;
    }

    @ExceptionHandler(org.springframework.web.client.RestClientResponseException.class)
    public ProblemDetail handleRestClientResponseException(org.springframework.web.client.RestClientResponseException ex) {
        HttpStatus status = HttpStatus.resolve(ex.getStatusCode().value());
        if (status == null) status = HttpStatus.BAD_GATEWAY;

        String message = ex.getStatusCode().value() == 429
                ? "Dịch vụ AI đang quá tải hạn mức yêu cầu (Rate Limit). Vui lòng thử lại sau giây lát."
                : "Không thể kết nối đến nhà cung cấp AI (" + ex.getStatusText() + "). Vui lòng kiểm tra lại cấu hình.";

        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(status, message);
        problemDetail.setTitle("Lỗi dịch vụ AI");
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/ai-service-error"));
        problemDetail.setProperty("timestamp", Instant.now());
        return problemDetail;
    }

    @ExceptionHandler(com.vitaezy.importproviders.exception.FileProcessingException.class)
    public ProblemDetail handleFileProcessingException(com.vitaezy.importproviders.exception.FileProcessingException ex) {
        log.warn("File processing error: {}", ex.getMessage());
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST,
                "Không thể xử lý tệp: " + ex.getMessage()
        );
        problemDetail.setTitle("Lỗi xử lý tệp");
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/file-processing-error"));
        problemDetail.setProperty("timestamp", Instant.now());
        return problemDetail;
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ProblemDetail handleDataIntegrityViolationException(DataIntegrityViolationException ex) {
        log.warn("Data integrity violation: {}", ex.getMessage());
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.CONFLICT,
                "Dữ liệu bị trùng lặp hoặc vi phạm ràng buộc hệ thống. Vui lòng kiểm tra lại thông tin."
        );
        problemDetail.setTitle("Xung đột dữ liệu");
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/conflict"));
        problemDetail.setProperty("timestamp", Instant.now());
        return problemDetail;
    }

    @ExceptionHandler(AiProviderExhaustedException.class)
    public ProblemDetail handleAiProviderExhausted(AiProviderExhaustedException ex) {
        log.error("All AI providers exhausted: {} — Providers tried: {}",
                ex.getMessage(), ex.getAttemptedProviders());
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Tất cả dịch vụ AI đều không khả dụng. Vui lòng thử lại sau."
        );
        problemDetail.setTitle("Dịch vụ AI không khả dụng");
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/ai-providers-exhausted"));
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setProperty("attemptedProviders", ex.getAttemptedProviders());
        return problemDetail;
    }

    @ExceptionHandler(Exception.class)
    public ProblemDetail handleGlobalException(Exception ex) {
        log.error("Unhandled internal server error occurred: ", ex);
        String title = translator.toLocale("error.internal_error");
        String safeDetail = "Đã có sự cố bất ngờ xảy ra trên hệ thống. Đội ngũ kỹ thuật đã ghi nhận và đang xử lý.";
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, safeDetail);
        problemDetail.setTitle(title);
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/internal-error"));
        problemDetail.setProperty("timestamp", Instant.now());
        return problemDetail;
    }
}
