package com.vitaezy.cvbuilder.dto;

import com.vitaezy.cvbuilder.entity.CvStatus;
import java.util.Map;

public record UpdateCvRequest(
        String title,
        String targetPosition,
        CvStatus status,
        Map<String, Object> personalInfo
) {}
