package com.vitaezy.portfolio.controller;

import com.vitaezy.portfolio.dto.TemplateDto;
import com.vitaezy.portfolio.entity.TemplateCategory;
import com.vitaezy.portfolio.service.TemplateService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/templates")
@RequiredArgsConstructor
public class TemplateController {

    private final TemplateService templateService;

    @GetMapping
    public ResponseEntity<List<TemplateDto>> getAllTemplates() {
        return ResponseEntity.ok(templateService.getAllTemplates());
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<TemplateDto>> getTemplatesByCategory(@PathVariable TemplateCategory category) {
        return ResponseEntity.ok(templateService.getTemplatesByCategory(category));
    }

    @GetMapping("/{templateId}")
    public ResponseEntity<TemplateDto> getTemplateById(@PathVariable UUID templateId) {
        return ResponseEntity.ok(templateService.getTemplateById(templateId));
    }
}
