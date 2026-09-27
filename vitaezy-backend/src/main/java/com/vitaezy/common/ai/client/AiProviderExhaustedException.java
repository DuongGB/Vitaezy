package com.vitaezy.common.ai.client;

import java.util.List;
import java.util.Map;

/**
 * Thrown when all AI providers in a fallback chain have been exhausted
 * without a successful response.
 */
public class AiProviderExhaustedException extends RuntimeException {

    private final List<String> attemptedProviders;
    private final Map<String, String> providerErrors;

    /**
     * Creates a new exception indicating all providers failed.
     *
     * @param message            descriptive error message
     * @param attemptedProviders ordered list of providers that were attempted
     * @param providerErrors     map of provider name to its error message
     */
    public AiProviderExhaustedException(String message,
                                         List<String> attemptedProviders,
                                         Map<String, String> providerErrors) {
        super(message);
        this.attemptedProviders = List.copyOf(attemptedProviders);
        this.providerErrors = Map.copyOf(providerErrors);
    }

    /** Returns the ordered list of providers that were attempted. */
    public List<String> getAttemptedProviders() {
        return attemptedProviders;
    }

    /** Returns a map of provider name to its error message. */
    public Map<String, String> getProviderErrors() {
        return providerErrors;
    }
}
