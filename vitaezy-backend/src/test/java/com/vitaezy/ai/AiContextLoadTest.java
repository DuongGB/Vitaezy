package com.vitaezy.ai;

import com.vitaezy.cvparser.config.AiConfig;
import org.junit.jupiter.api.Test;
import org.springframework.ai.autoconfigure.chat.client.ChatClientAutoConfiguration;
import org.springframework.ai.autoconfigure.openai.OpenAiAutoConfiguration;
import org.springframework.ai.autoconfigure.retry.SpringAiRetryAutoConfiguration;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.retry.support.RetryTemplate;

import static org.assertj.core.api.Assertions.assertThat;

class AiContextLoadTest {

    private final ApplicationContextRunner contextRunner = new ApplicationContextRunner()
            .withPropertyValues(
                    "spring.ai.retry.max-attempts=3",
                    "spring.ai.retry.backoff.initial-interval=1500ms",
                    "spring.ai.retry.backoff.multiplier=2",
                    "spring.ai.retry.backoff.max-interval=6000ms",
                    "spring.ai.openai.api-key=test-api-key",
                    "app.ai.provider=gemini",
                    "app.ai.model=gemini-2.0-flash",
                    "app.ai.temperature=0.1",
                    "app.ai.max-tokens=4096",
                    "app.ai.max-retries=2"
            )
            .withConfiguration(AutoConfigurations.of(
                    SpringAiRetryAutoConfiguration.class,
                    OpenAiAutoConfiguration.class,
                    ChatClientAutoConfiguration.class,
                    AiConfig.class
            ));

    @Test
    void shouldSuccessfullyInstantiateRetryTemplateAndChatClient() {
        contextRunner.run(context -> {
            assertThat(context).hasNotFailed();
            assertThat(context).hasSingleBean(RetryTemplate.class);
            assertThat(context).hasSingleBean(ChatClient.class);
        });
    }
}
