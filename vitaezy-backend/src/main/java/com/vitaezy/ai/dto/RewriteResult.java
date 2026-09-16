package com.vitaezy.ai.dto;

public record RewriteResult(
    String rewrittenText,
    String tone,
    int wordCount
) {}
