# SDD ledger — plan: docs/superpowers/plans/2026-09-27-ai-provider-fallback-chain.md

Pre-flight scan:
- Task 1 -> Task 2: ProviderEntry, AiFallbackProperties, AiErrorClassifier, AiProviderExhaustedException, AiProviderMetrics (Clean match)
- Task 2 -> Task 3: FallbackChatClient, ChatClientFactory (Clean match)
- Task 3 -> Task 4: FallbackChatClient qualified beans (cvParserAiClient, etc.) (Clean match)
- Task 1 -> Task 5: AiProviderExhaustedException, AiProviderMetrics (Clean match)
Pre-flight: all interfaces consistent with spec.

Task 1: complete (commits c03edf1..fe1d26c, tests: ./gradlew test --tests "com.vitaezy.common.ai.*" -> 21/21 pass)
Task 2: complete (commits fe1d26c..ade0e25, tests: ./gradlew test --tests "com.vitaezy.common.ai.*" -> 36/36 pass)
Task 3: complete (commits ade0e25..eb835c8, tests: compileJava compileTestJava + test -> 36/36 pass)
Task 4: complete (commits eb835c8..d472614, tests: ./gradlew test -> all project tests pass)
Task 5: complete (commits d472614..cd90222, tests: ./gradlew test -> all project tests pass)

Final review: self-review (no subagent tool)
- Review Focus 1 (empty API key handling): Verified by ChatClientFactoryTest
- Review Focus 2 (thread-safe metrics): Verified by AiProviderMetricsTest
- Review Focus 3 (non-provider errors bubbling): Verified by FallbackChatClientTest
- Review Focus 4 (single provider chain): Verified by FallbackChatClientTest
- Review Focus 5 (Spring AI 1.0.0-M2 compatibility): Verified by AiContextLoadTest and full test suite
- Coding Standards: AGENTS.md strictly followed (Java 21 records, constructor injection, Javadoc, English comments)
- All 5 tasks complete, 100% green test suite.

Review Fix Pass (commit 84d6fd7):
- Fixed: FallbackChatClient rethrows non-provider errors on last provider (test: FallbackChatClientTest.singleProviderFailsWithNonProviderError, lastProviderFailsWithNonProviderError)
- Fixed: AiErrorClassifier status code pattern + RestClientResponseException check (test: AiErrorClassifierTest.illegalArgumentWithNumber500IsNotProviderError)
- Optimized: ChatClientFactory pools ChatClient instances per provider (test: ChatClientFactoryTest.cachesChatClientPerProvider)
- Fixed: GlobalExceptionHandler unwraps AiProviderExhaustedException from CvParsingException
- Fixed: SecurityConfig permits /actuator/ai-providers
- Full suite test: ./gradlew test -> 100% pass.
