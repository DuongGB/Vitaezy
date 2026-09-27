package com.vitaezy.ai;

import com.vitaezy.common.ai.client.ChatClientFactory;
import com.vitaezy.common.ai.config.AiClientAutoConfiguration;
import com.vitaezy.common.ai.metrics.AiProviderMetrics;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

import static org.assertj.core.api.Assertions.assertThat;

class AiContextLoadTest {

    private final ApplicationContextRunner contextRunner = new ApplicationContextRunner()
            .withPropertyValues(
                    "app.ai.fallback-on-all-errors=false",
                    "app.ai.providers.gemini.base-url=https://example.com",
                    "app.ai.providers.gemini.api-key=test-gemini-key",
                    "app.ai.providers.gemini.model=gemini-2.5-flash",
                    "app.ai.providers.gemini.enabled=true",
                    "app.ai.chains.default[0]=gemini",
                    "app.ai.chains.cv-parser[0]=gemini",
                    "app.ai.chains.content-rewriter[0]=gemini",
                    "app.ai.chains.skill-suggester[0]=gemini",
                    "app.ai.chains.jd-matcher[0]=gemini"
            )
            .withConfiguration(AutoConfigurations.of(
                    ChatClientFactory.class,
                    AiClientAutoConfiguration.class
            ));

    @Test
    void shouldSuccessfullyInstantiateAiBeans() {
        contextRunner.run(context -> {
            assertThat(context).hasNotFailed();
            assertThat(context).hasSingleBean(AiProviderMetrics.class);
            assertThat(context).hasSingleBean(ChatClient.class);
            assertThat(context).hasBean("cvParserAiClient");
            assertThat(context).hasBean("contentRewriterAiClient");
            assertThat(context).hasBean("skillSuggesterAiClient");
            assertThat(context).hasBean("jdMatcherAiClient");
        });
    }
}
