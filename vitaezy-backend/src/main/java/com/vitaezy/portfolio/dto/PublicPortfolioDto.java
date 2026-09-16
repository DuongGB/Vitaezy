package com.vitaezy.portfolio.dto;

import com.vitaezy.cvbuilder.dto.CvDto;

import java.util.Map;

public record PublicPortfolioDto(
        String slug,
        String userName,
        String userAvatar,
        CvDto cv,
        TemplateDto template,
        Map<String, Object> themeConfig
) {
}
