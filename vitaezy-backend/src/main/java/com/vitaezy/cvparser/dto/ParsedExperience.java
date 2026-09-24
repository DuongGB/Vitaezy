package com.vitaezy.cvparser.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

/**
 * Parsed representation of an experience entry.
 *
 * @param company     the company name
 * @param position    the job title/position
 * @param startDate   the start date
 * @param endDate     the end date
 * @param description the job description
 * @param highlights  key achievements or responsibilities
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record ParsedExperience(
        String company,
        String position,
        String startDate,
        String endDate,
        String description,
        List<String> highlights
) {
}
