package com.vitaezy.importproviders.provider;

import com.vitaezy.auth.entity.DataSourceType;
import com.vitaezy.importproviders.config.ImportProperties;
import com.vitaezy.importproviders.model.ImportContext;
import com.vitaezy.importproviders.model.SectionDraft;
import com.vitaezy.importproviders.model.SectionType;
import com.vitaezy.importproviders.provider.github.GitHubRepoResponse;
import com.vitaezy.importproviders.spi.ImportProvider;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

/**
 * Provider for GITHUB data source type.
 */
@Component
public class GitHubProvider implements ImportProvider {

    private final WebClient webClient;
    private final ImportProperties.GitHubConfig githubConfig;

    public GitHubProvider(WebClient.Builder webClientBuilder, ImportProperties importProperties) {
        this.githubConfig = importProperties.github();
        this.webClient = webClientBuilder.baseUrl(githubConfig.apiBaseUrl()).build();
    }

    @Override
    public boolean supports(DataSourceType type) {
        return DataSourceType.GITHUB.equals(type);
    }

    @Override
    public List<SectionDraft> fetchSections(ImportContext context) {
        String accessToken = context.params().get("accessToken");
        if (accessToken == null || accessToken.isBlank()) {
            throw new IllegalArgumentException("GitHub accessToken is missing");
        }

        List<GitHubRepoResponse> repos;
        try {
            repos = webClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/user/repos")
                            .queryParam("sort", "updated")
                            .queryParam("per_page", githubConfig.maxRepos())
                            .queryParam("type", "owner")
                            .build())
                    .header("Authorization", "Bearer " + accessToken)
                    .header("Accept", "application/vnd.github.v3+json")
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<List<GitHubRepoResponse>>() {})
                    .block();
        } catch (WebClientResponseException e) {
            throw new RuntimeException("Failed to fetch repositories from GitHub", e);
        }

        if (repos == null) {
            return List.of();
        }

        List<SectionDraft> drafts = new ArrayList<>();
        List<String> uniqueLanguages = new ArrayList<>();
        int order = 1;

        for (GitHubRepoResponse repo : repos) {
            if (repo.fork() || repo.archived()) {
                continue; // Skip forks and archived repos
            }

            Map<String, Object> content = new HashMap<>();
            content.put("name", repo.name());
            content.put("description", repo.description());
            content.put("language", repo.language());
            content.put("stars", repo.stargazers_count());
            content.put("url", repo.html_url());
            content.put("topics", repo.topics());

            drafts.add(new SectionDraft(
                    SectionType.PROJECT,
                    repo.name(),
                    content,
                    "GITHUB",
                    order++
            ));

            if (repo.language() != null && !uniqueLanguages.contains(repo.language())) {
                uniqueLanguages.add(repo.language());
            }
        }

        if (!uniqueLanguages.isEmpty()) {
            Map<String, Object> skillsContent = Map.of("skills", uniqueLanguages);
            drafts.add(new SectionDraft(
                    SectionType.SKILL,
                    "Languages",
                    skillsContent,
                    "GITHUB",
                    0
            ));
        }

        return drafts;
    }
}
