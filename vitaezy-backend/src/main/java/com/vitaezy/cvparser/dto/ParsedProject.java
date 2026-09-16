package com.vitaezy.cvparser.dto;

import java.util.List;

/**
 * Parsed representation of a project entry.
 *
 * @param name         the project name
 * @param description  the project description
 * @param url          the project URL
 * @param technologies the list of technologies used
 */
public record ParsedProject(
        String name,
        String description,
        String url,
        List<String> technologies
) {
}
