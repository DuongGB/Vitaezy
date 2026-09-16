package com.vitaezy.cvparser.service;

import com.vitaezy.cvparser.dto.*;
import com.vitaezy.importproviders.model.SectionDraft;
import com.vitaezy.importproviders.model.SectionType;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Mapper for converting CvParsedResult to SectionDrafts.
 */
@Component
public class CvParserMapper {

    private static final String SOURCE_PROVIDER = "CV_PARSER";

    /**
     * Maps the parsed result to a list of SectionDrafts.
     *
     * @param result the parsed result
     * @return a list of section drafts
     */
    public List<SectionDraft> mapToSectionDrafts(CvParsedResult result) {
        List<SectionDraft> drafts = new ArrayList<>();

        if (result == null) {
            return drafts;
        }

        // 0: Personal Info
        Map<String, Object> personalInfo = new HashMap<>();
        if (result.fullName() != null) personalInfo.put("fullName", result.fullName());
        if (result.email() != null) personalInfo.put("email", result.email());
        if (result.phone() != null) personalInfo.put("phone", result.phone());
        if (result.summary() != null) personalInfo.put("summary", result.summary());

        if (!personalInfo.isEmpty()) {
            drafts.add(new SectionDraft(SectionType.CUSTOM, "Personal Information", personalInfo, SOURCE_PROVIDER, 0));
        }

        // 2: Experience
        if (result.experiences() != null && !result.experiences().isEmpty()) {
            for (ParsedExperience exp : result.experiences()) {
                Map<String, Object> content = new HashMap<>();
                content.put("company", exp.company());
                content.put("position", exp.position());
                content.put("startDate", exp.startDate());
                content.put("endDate", exp.endDate());
                content.put("description", exp.description());
                content.put("highlights", exp.highlights());

                String title = (exp.position() != null ? exp.position() : "") +
                        (exp.company() != null ? " @ " + exp.company() : "");
                if (title.isBlank()) title = "Experience";

                drafts.add(new SectionDraft(SectionType.EXPERIENCE, title, content, SOURCE_PROVIDER, 2));
            }
        }

        // 3: Education
        if (result.educations() != null && !result.educations().isEmpty()) {
            for (ParsedEducation edu : result.educations()) {
                Map<String, Object> content = new HashMap<>();
                content.put("institution", edu.institution());
                content.put("degree", edu.degree());
                content.put("field", edu.field());
                content.put("startDate", edu.startDate());
                content.put("endDate", edu.endDate());
                content.put("gpa", edu.gpa());

                String title = (edu.degree() != null ? edu.degree() : "") +
                        (edu.institution() != null ? " @ " + edu.institution() : "");
                if (title.isBlank()) title = "Education";

                drafts.add(new SectionDraft(SectionType.EDUCATION, title, content, SOURCE_PROVIDER, 3));
            }
        }

        // 4: Skills
        if (result.skills() != null && !result.skills().isEmpty()) {
            drafts.add(new SectionDraft(SectionType.SKILL, "Skills", Map.of("skills", result.skills()), SOURCE_PROVIDER, 4));
        }

        // 5: Projects
        if (result.projects() != null && !result.projects().isEmpty()) {
            for (ParsedProject proj : result.projects()) {
                Map<String, Object> content = new HashMap<>();
                content.put("name", proj.name());
                content.put("description", proj.description());
                content.put("url", proj.url());
                content.put("technologies", proj.technologies());

                String title = proj.name() != null ? proj.name() : "Project";

                drafts.add(new SectionDraft(SectionType.PROJECT, title, content, SOURCE_PROVIDER, 5));
            }
        }

        // 6: Certifications
        if (result.certifications() != null && !result.certifications().isEmpty()) {
            for (ParsedCertification cert : result.certifications()) {
                Map<String, Object> content = new HashMap<>();
                content.put("name", cert.name());
                content.put("issuer", cert.issuer());
                content.put("date", cert.date());
                content.put("url", cert.url());

                String title = cert.name() != null ? cert.name() : "Certification";

                drafts.add(new SectionDraft(SectionType.CERTIFICATION, title, content, SOURCE_PROVIDER, 6));
            }
        }

        return drafts;
    }
}
