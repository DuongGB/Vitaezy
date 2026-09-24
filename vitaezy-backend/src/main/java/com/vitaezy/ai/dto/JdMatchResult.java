package com.vitaezy.ai.dto;

import java.util.List;

public record JdMatchResult(
    int overallScore,
    List<String> matchedSkills,
    List<String> missingSkills,
    List<String> suggestions,
    String summary
) {}
