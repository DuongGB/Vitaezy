package com.vitaezy.export.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vitaezy.common.exception.ResourceNotFoundException;
import com.vitaezy.cvbuilder.entity.Cv;
import com.vitaezy.cvbuilder.entity.Section;
import com.vitaezy.cvbuilder.repository.CvRepository;
import com.vitaezy.cvbuilder.repository.SectionRepository;
import com.vitaezy.export.dto.CvVersionDetailDto;
import com.vitaezy.export.dto.CvVersionDto;
import com.vitaezy.export.entity.CvVersion;
import com.vitaezy.export.repository.CvVersionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CvVersionService {

    private final CvVersionRepository cvVersionRepository;
    private final CvRepository cvRepository;
    private final SectionRepository sectionRepository;
    private final ObjectMapper objectMapper;

    @Transactional
    public CvVersionDto createVersion(UUID cvId, UUID userId, String label) {
        Cv cv = cvRepository.findByIdAndUserId(cvId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CV", "id", cvId));

        int nextVersion = cvVersionRepository.findMaxVersionNumberByCvId(cvId) + 1;

        Map<String, Object> snapshot = new HashMap<>();
        List<Map<String, Object>> sections = cv.getSections().stream()
                .map(section -> {
                    Map<String, Object> secMap = new HashMap<>();
                    secMap.put("type", section.getType().name());
                    secMap.put("title", section.getTitle());
                    secMap.put("content", section.getContent());
                    secMap.put("orderIndex", section.getOrderIndex());
                    secMap.put("visible", section.isVisible());
                    return secMap;
                })
                .collect(Collectors.toList());
        snapshot.put("sections", sections);
        snapshot.put("title", cv.getTitle());
        snapshot.put("targetPosition", cv.getTargetPosition());

        CvVersion version = CvVersion.builder()
                .cv(cv)
                .versionNumber(nextVersion)
                .snapshot(snapshot)
                .label(label)
                .createdBy(userId.toString())
                .build();

        return CvVersionDto.from(cvVersionRepository.save(version));
    }

    @Transactional(readOnly = true)
    public List<CvVersionDto> getVersions(UUID cvId, UUID userId) {
        if (cvRepository.findByIdAndUserId(cvId, userId).isEmpty()) {
            throw new ResourceNotFoundException("CV", "id", cvId);
        }
        return cvVersionRepository.findByCvIdOrderByVersionNumberDesc(cvId).stream()
                .map(CvVersionDto::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CvVersionDetailDto getVersion(UUID cvId, int versionNumber, UUID userId) {
        if (cvRepository.findByIdAndUserId(cvId, userId).isEmpty()) {
            throw new ResourceNotFoundException("CV", "id", cvId);
        }
        CvVersion version = cvVersionRepository.findByCvIdAndVersionNumber(cvId, versionNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Version", "versionNumber", versionNumber));
        return CvVersionDetailDto.from(version);
    }

    @Transactional
    public void restoreVersion(UUID cvId, int versionNumber, UUID userId) {
        Cv cv = cvRepository.findByIdAndUserId(cvId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CV", "id", cvId));
        
        CvVersion version = cvVersionRepository.findByCvIdAndVersionNumber(cvId, versionNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Version", "versionNumber", versionNumber));

        Map<String, Object> snapshot = version.getSnapshot();
        if (snapshot.containsKey("title")) {
            cv.setTitle((String) snapshot.get("title"));
        }
        if (snapshot.containsKey("targetPosition")) {
            cv.setTargetPosition((String) snapshot.get("targetPosition"));
        }

        // Delete old sections
        sectionRepository.deleteAll(cv.getSections());
        cv.getSections().clear();

        // Restore sections from snapshot
        if (snapshot.containsKey("sections")) {
            List<Map<String, Object>> sectionsData = objectMapper.convertValue(snapshot.get("sections"), new TypeReference<>() {});
            for (Map<String, Object> secData : sectionsData) {
                Section section = new Section();
                section.setCv(cv);
                section.setType(com.vitaezy.importproviders.model.SectionType.valueOf((String) secData.get("type")));
                section.setTitle((String) secData.get("title"));
                section.setContent(objectMapper.convertValue(secData.get("content"), new TypeReference<Map<String, Object>>() {}));
                section.setOrderIndex((Integer) secData.get("orderIndex"));
                section.setVisible((Boolean) secData.get("visible"));
                cv.getSections().add(section);
            }
        }
        cvRepository.save(cv);
    }
}
