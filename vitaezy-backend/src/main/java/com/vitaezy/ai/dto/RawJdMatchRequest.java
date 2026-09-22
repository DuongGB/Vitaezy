package com.vitaezy.ai.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Request payload for matching raw CV content against a Job Description.
 *
 * @param cvContent      the raw CV content or serialized sections
 * @param jobDescription the job description to match against
 */
public record RawJdMatchRequest(
    @NotBlank(message = "CV content must not be blank")
    String cvContent,

    @NotBlank(message = "Job description must not be blank")
    String jobDescription
) {}
