package com.vitaezy.portfolio.dto;

import java.util.Map;

public record ThemeConfig(
        String primaryColor,
        String secondaryColor,
        String backgroundColor,
        String textColor,
        String fontFamily,
        String headingFontFamily,
        String fontSize,
        Map<String, Object> customProperties
) {
}
