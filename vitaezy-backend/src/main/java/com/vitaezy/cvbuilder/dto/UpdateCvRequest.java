package com.vitaezy.cvbuilder.dto;

import com.vitaezy.cvbuilder.entity.CvStatus;

public record UpdateCvRequest(
        String title,
        String targetPosition,
        CvStatus status
) {}
