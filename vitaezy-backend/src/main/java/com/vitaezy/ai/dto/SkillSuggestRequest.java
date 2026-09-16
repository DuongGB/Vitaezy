package com.vitaezy.ai.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record SkillSuggestRequest(
    @NotBlank String currentRole,
    List<String> existingSkills
) {}
