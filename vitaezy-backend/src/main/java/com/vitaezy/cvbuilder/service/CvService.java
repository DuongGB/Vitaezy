package com.vitaezy.cvbuilder.service;

import com.vitaezy.auth.entity.User;
import com.vitaezy.auth.repository.UserRepository;
import com.vitaezy.common.exception.ResourceNotFoundException;
import com.vitaezy.cvbuilder.dto.CreateCvRequest;
import com.vitaezy.cvbuilder.dto.CvDto;
import com.vitaezy.cvbuilder.dto.CvSummaryDto;
import com.vitaezy.cvbuilder.dto.UpdateCvRequest;
import com.vitaezy.cvbuilder.entity.Cv;
import com.vitaezy.cvbuilder.entity.CvStatus;
import com.vitaezy.cvbuilder.entity.Section;
import com.vitaezy.cvbuilder.repository.CvRepository;
import com.vitaezy.importproviders.model.SectionDraft;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class CvService {

    private final CvRepository cvRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<CvSummaryDto> getUserCvs(UUID userId) {
        return cvRepository.findSummariesByUserId(userId);
    }

    @Transactional(readOnly = true)
    public CvDto getCvById(UUID cvId, UUID userId) {
        Cv cv = cvRepository.findByIdAndUserId(cvId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CV", "id", cvId));
        return CvDto.from(cv);
    }

    public CvDto createCv(UUID userId, CreateCvRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Cv cv = new Cv();
        cv.setUser(user);
        cv.setTitle(request.title());
        cv.setTargetPosition(request.targetPosition());
        cv.setStatus(CvStatus.DRAFT);
        if (request.personalInfo() != null) {
            cv.setPersonalInfo(new HashMap<>(request.personalInfo()));
        }
        
        cv = cvRepository.save(cv);
        return CvDto.from(cv);
    }

    public CvDto updateCv(UUID cvId, UUID userId, UpdateCvRequest request) {
        Cv cv = cvRepository.findByIdAndUserId(cvId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CV", "id", cvId));

        if (request.title() != null) {
            cv.setTitle(request.title());
        }
        if (request.targetPosition() != null) {
            cv.setTargetPosition(request.targetPosition());
        }
        if (request.status() != null) {
            cv.setStatus(request.status());
        }
        if (request.personalInfo() != null) {
            cv.setPersonalInfo(new HashMap<>(request.personalInfo()));
        }

        cv = cvRepository.save(cv);
        return CvDto.from(cv);
    }

    public void deleteCv(UUID cvId, UUID userId) {
        Cv cv = cvRepository.findByIdAndUserId(cvId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CV", "id", cvId));
        cvRepository.delete(cv);
    }

    public CvDto cloneCv(UUID cvId, UUID userId, String newTitle) {
        Cv originalCv = cvRepository.findByIdAndUserId(cvId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CV", "id", cvId));

        Cv clonedCv = new Cv();
        clonedCv.setUser(originalCv.getUser());
        clonedCv.setTitle(newTitle != null && !newTitle.isBlank() ? newTitle : originalCv.getTitle() + " (Copy)");
        clonedCv.setTargetPosition(originalCv.getTargetPosition());
        clonedCv.setStatus(CvStatus.DRAFT);
        if (originalCv.getPersonalInfo() != null) {
            clonedCv.setPersonalInfo(new HashMap<>(originalCv.getPersonalInfo()));
        }

        for (Section originalSection : originalCv.getSections()) {
            Section clonedSection = new Section();
            clonedSection.setCv(clonedCv);
            clonedSection.setType(originalSection.getType());
            clonedSection.setTitle(originalSection.getTitle());
            
            // Deep copy map content
            Map<String, Object> clonedContent = new HashMap<>();
            if (originalSection.getContent() != null) {
                clonedContent.putAll(originalSection.getContent());
            }
            clonedSection.setContent(clonedContent);
            
            clonedSection.setOrderIndex(originalSection.getOrderIndex());
            clonedSection.setVisible(originalSection.isVisible());
            
            clonedCv.getSections().add(clonedSection);
        }

        clonedCv = cvRepository.save(clonedCv);
        return CvDto.from(clonedCv);
    }

    public CvDto importSections(UUID cvId, UUID userId, List<SectionDraft> drafts) {
        Cv cv = cvRepository.findByIdAndUserId(cvId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CV", "id", cvId));

        int currentMaxOrder = cv.getSections().stream()
                .mapToInt(Section::getOrderIndex)
                .max()
                .orElse(-1);

        for (SectionDraft draft : drafts) {
            currentMaxOrder++;
            Section section = new Section();
            section.setCv(cv);
            section.setType(draft.type());
            section.setTitle(draft.title());
            section.setContent(draft.content() != null ? draft.content() : new HashMap<>());
            section.setOrderIndex(currentMaxOrder);
            section.setVisible(true);
            
            cv.getSections().add(section);
        }

        cv = cvRepository.save(cv);
        return CvDto.from(cv);
    }
}
