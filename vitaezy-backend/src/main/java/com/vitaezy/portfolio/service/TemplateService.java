package com.vitaezy.portfolio.service;

import com.vitaezy.common.exception.ResourceNotFoundException;
import com.vitaezy.portfolio.dto.TemplateDto;
import com.vitaezy.portfolio.entity.TemplateCategory;
import com.vitaezy.portfolio.repository.TemplateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TemplateService {

    private final TemplateRepository templateRepository;

    public List<TemplateDto> getAllTemplates() {
        return templateRepository.findByIsActiveTrue().stream()
                .map(TemplateDto::from)
                .collect(Collectors.toList());
    }

    public List<TemplateDto> getTemplatesByCategory(TemplateCategory category) {
        return templateRepository.findByCategoryAndIsActiveTrue(category).stream()
                .map(TemplateDto::from)
                .collect(Collectors.toList());
    }

    public TemplateDto getTemplateById(UUID id) {
        return templateRepository.findById(id)
                .map(TemplateDto::from)
                .orElseThrow(() -> new ResourceNotFoundException("Template", "id", id));
    }

    public TemplateDto getDefaultTemplate() {
        return templateRepository.findByName("Minimalist Pro")
                .map(TemplateDto::from)
                .orElseGet(() -> {
                    var templates = templateRepository.findByIsActiveTrue();
                    return templates.isEmpty() ? null : TemplateDto.from(templates.get(0));
                });
    }
}
