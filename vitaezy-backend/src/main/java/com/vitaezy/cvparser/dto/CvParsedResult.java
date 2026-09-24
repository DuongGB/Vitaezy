package com.vitaezy.cvparser.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

/**
 * Main parsed result from the LLM containing the structured CV data.
 *
 * @param fullName       the person's full name
 * @param email          the person's email
 * @param phone          the person's phone number
 * @param summary        the professional summary
 * @param experiences    the list of parsed experiences
 * @param educations     the list of parsed educations
 * @param skills         the list of parsed skills
 * @param certifications the list of parsed certifications
 * @param projects       the list of parsed projects
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record CvParsedResult(
        String fullName,
        String email,
        String phone,
        String summary,
        List<ParsedExperience> experiences,
        List<ParsedEducation> educations,
        List<String> skills,
        List<ParsedCertification> certifications,
        List<ParsedProject> projects
) {
}
