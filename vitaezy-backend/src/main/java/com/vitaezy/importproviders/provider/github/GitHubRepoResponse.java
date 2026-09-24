package com.vitaezy.importproviders.provider.github;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

/**
 * DTO mapping GitHub API repository response fields.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record GitHubRepoResponse(
        String name,
        String description,
        String language,
        int stargazers_count,
        String html_url,
        List<String> topics,
        boolean fork,
        boolean archived
) {
}
