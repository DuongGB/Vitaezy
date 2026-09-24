package com.vitaezy.cvparser;

import com.vitaezy.cvparser.dto.*;
import com.vitaezy.cvparser.service.CvParserMapper;
import com.vitaezy.importproviders.model.SectionDraft;
import com.vitaezy.importproviders.model.SectionType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class CvParserMapperTest {

    private CvParserMapper cvParserMapper;

    @BeforeEach
    void setUp() {
        cvParserMapper = new CvParserMapper();
    }

    @Test
    @DisplayName("mapToSectionDrafts - Successfully maps CvParsedResult to grouped SectionDrafts with items")
    void mapToSectionDrafts_Success() {
        CvParsedResult result = new CvParsedResult(
                "Nguyen Van A",
                "vana@example.com",
                "0912345678",
                "Software Architect",
                List.of(
                        new ParsedExperience("TechCorp", "Lead Dev", "2020", "2023", "Led backend team", List.of("Delivered MVP", "Mentored devs")),
                        new ParsedExperience("StartupX", "Senior Dev", "2018", "2020", "Built microservices", List.of("Designed APIs"))
                ),
                List.of(
                        new ParsedEducation("HUST", "Bachelor", "CS", "2014", "2018", "3.8")
                ),
                List.of("Java", "Spring Boot", "React"),
                List.of(
                        new ParsedCertification("AWS SAA", "Amazon", "2023", "https://aws.com")
                ),
                List.of(
                        new ParsedProject("Vitaezy", "CV Builder platform", "https://vitaezy.com", List.of("Spring Boot", "React"))
                )
        );

        List<SectionDraft> drafts = cvParserMapper.mapToSectionDrafts(result);

        assertThat(drafts).isNotNull();
        // Check personal info draft
        SectionDraft personalInfo = drafts.stream()
                .filter(d -> d.type() == SectionType.CUSTOM && "Personal Information".equals(d.title()))
                .findFirst()
                .orElse(null);
        assertThat(personalInfo).isNotNull();
        assertThat(personalInfo.content().get("fullName")).isEqualTo("Nguyen Van A");

        // Check experience draft
        SectionDraft experience = drafts.stream()
                .filter(d -> d.type() == SectionType.EXPERIENCE)
                .findFirst()
                .orElse(null);
        assertThat(experience).isNotNull();
        assertThat(experience.title()).isEqualTo("Kinh nghiệm làm việc");
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> expItems = (List<Map<String, Object>>) experience.content().get("items");
        assertThat(expItems).hasSize(2);
        assertThat(expItems.get(0).get("company")).isEqualTo("TechCorp");
        assertThat(expItems.get(0).get("role")).isEqualTo("Lead Dev");

        // Check education draft
        SectionDraft education = drafts.stream()
                .filter(d -> d.type() == SectionType.EDUCATION)
                .findFirst()
                .orElse(null);
        assertThat(education).isNotNull();
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> eduItems = (List<Map<String, Object>>) education.content().get("items");
        assertThat(eduItems).hasSize(1);
        assertThat(eduItems.get(0).get("institution")).isEqualTo("HUST");

        // Check skills draft
        SectionDraft skill = drafts.stream()
                .filter(d -> d.type() == SectionType.SKILL)
                .findFirst()
                .orElse(null);
        assertThat(skill).isNotNull();
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> skillItems = (List<Map<String, Object>>) skill.content().get("items");
        assertThat(skillItems).hasSize(1);
        assertThat(skillItems.get(0).get("description")).isEqualTo("Java, Spring Boot, React");
    }
}
