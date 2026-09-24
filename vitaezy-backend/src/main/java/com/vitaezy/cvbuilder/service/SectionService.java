package com.vitaezy.cvbuilder.service;

import com.vitaezy.common.exception.ResourceNotFoundException;
import com.vitaezy.cvbuilder.dto.CreateSectionRequest;
import com.vitaezy.cvbuilder.dto.ReorderRequest;
import com.vitaezy.cvbuilder.dto.SectionDto;
import com.vitaezy.cvbuilder.dto.UpdateSectionRequest;
import com.vitaezy.cvbuilder.entity.Cv;
import com.vitaezy.cvbuilder.entity.Section;
import com.vitaezy.cvbuilder.repository.CvRepository;
import com.vitaezy.cvbuilder.repository.SectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class SectionService {

    private final SectionRepository sectionRepository;
    private final CvRepository cvRepository;

    public SectionDto addSection(UUID cvId, UUID userId, CreateSectionRequest request) {
        Cv cv = cvRepository.findByIdAndUserId(cvId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CV", "id", cvId));

        int orderIndex = cv.getSections().stream()
                .mapToInt(Section::getOrderIndex)
                .max()
                .orElse(-1) + 1;

        Section section = new Section();
        section.setCv(cv);
        section.setType(request.type());
        section.setTitle(request.title());
        section.setContent(request.content() != null ? request.content() : new HashMap<>());
        section.setOrderIndex(orderIndex);
        section.setVisible(true);

        section = sectionRepository.save(section);
        return SectionDto.from(section);
    }

    public SectionDto updateSection(UUID cvId, UUID sectionId, UUID userId, UpdateSectionRequest request) {
        // verify ownership implicitly by checking cv
        Cv cv = cvRepository.findByIdAndUserId(cvId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CV", "id", cvId));

        Section section = sectionRepository.findByIdAndCvId(sectionId, cvId)
                .orElseThrow(() -> new ResourceNotFoundException("Section", "id", sectionId));

        if (request.title() != null) {
            section.setTitle(request.title());
        }
        if (request.content() != null) {
            section.setContent(request.content());
        }
        if (request.visible() != null) {
            section.setVisible(request.visible());
        }

        section = sectionRepository.save(section);
        return SectionDto.from(section);
    }

    public void deleteSection(UUID cvId, UUID sectionId, UUID userId) {
        Cv cv = cvRepository.findByIdAndUserId(cvId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CV", "id", cvId));

        Section section = sectionRepository.findByIdAndCvId(sectionId, cvId)
                .orElseThrow(() -> new ResourceNotFoundException("Section", "id", sectionId));

        sectionRepository.delete(section);
    }

    public List<SectionDto> reorderSections(UUID cvId, UUID userId, ReorderRequest request) {
        Cv cv = cvRepository.findByIdAndUserId(cvId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CV", "id", cvId));

        for (ReorderRequest.ReorderItem item : request.items()) {
            sectionRepository.updateOrderIndex(item.sectionId(), cvId, item.orderIndex());
        }

        return sectionRepository.findByCvIdOrderByOrderIndexAsc(cvId).stream()
                .map(SectionDto::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SectionDto> listSections(UUID cvId, UUID userId) {
        cvRepository.findByIdAndUserId(cvId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CV", "id", cvId));
        return sectionRepository.findByCvIdOrderByOrderIndexAsc(cvId).stream()
                .map(SectionDto::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SectionDto getSection(UUID cvId, UUID sectionId, UUID userId) {
        cvRepository.findByIdAndUserId(cvId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CV", "id", cvId));

        Section section = sectionRepository.findByIdAndCvId(sectionId, cvId)
                .orElseThrow(() -> new ResourceNotFoundException("Section", "id", sectionId));

        return SectionDto.from(section);
    }
}
