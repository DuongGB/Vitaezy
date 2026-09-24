package com.vitaezy.cvparser.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Parsed representation of an education entry.
 *
 * @param institution the institution name
 * @param degree      the degree obtained
 * @param field       the field of study
 * @param startDate   the start date
 * @param endDate     the end date
 * @param gpa         the GPA or grade
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record ParsedEducation(
        String institution,
        String degree,
        String field,
        String startDate,
        String endDate,
        String gpa
) {
}
