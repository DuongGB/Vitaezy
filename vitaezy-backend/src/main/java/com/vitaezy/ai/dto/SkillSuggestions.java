package com.vitaezy.ai.dto;

import java.util.List;

public record SkillSuggestions(
    List<String> technicalSkills,
    List<String> softSkills,
    List<String> trendingSkills
) {}
