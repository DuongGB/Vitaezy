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
            List<Map<String, Object>> items = new ArrayList<>();
            for (int i = 0; i < result.experiences().size(); i++) {
                ParsedExperience exp = result.experiences().get(i);
                Map<String, Object> item = new HashMap<>();
                item.put("id", "exp-" + System.currentTimeMillis() + "-" + i);
                item.put("company", exp.company() != null ? exp.company() : "");
                item.put("role", exp.position() != null ? exp.position() : "");
                item.put("position", exp.position() != null ? exp.position() : "");
                String duration = (exp.startDate() != null ? exp.startDate() : "") +
                        (exp.endDate() != null ? " - " + exp.endDate() : "");
                item.put("duration", !duration.isBlank() ? duration : "2021 - 2024");
                item.put("startDate", exp.startDate());
                item.put("endDate", exp.endDate());
                item.put("description", exp.description() != null ? exp.description() : "");
                item.put("highlights", exp.highlights() != null ? exp.highlights() : List.of());
                items.add(item);
            }
            Map<String, Object> content = new HashMap<>();
            content.put("items", items);
            drafts.add(new SectionDraft(SectionType.EXPERIENCE, "Kinh nghiệm làm việc", content, SOURCE_PROVIDER, 2));
        }

        // 3: Education
        if (result.educations() != null && !result.educations().isEmpty()) {
            List<Map<String, Object>> items = new ArrayList<>();
            for (int i = 0; i < result.educations().size(); i++) {
                ParsedEducation edu = result.educations().get(i);
                Map<String, Object> item = new HashMap<>();
                item.put("id", "edu-" + System.currentTimeMillis() + "-" + i);
                item.put("institution", edu.institution() != null ? edu.institution() : "");
                item.put("degree", edu.degree() != null ? edu.degree() : (edu.field() != null ? edu.field() : ""));
                item.put("field", edu.field());
                String year = (edu.startDate() != null ? edu.startDate() : "") +
                        (edu.endDate() != null ? " - " + edu.endDate() : "");
                item.put("year", !year.isBlank() ? year : "2017 - 2021");
                item.put("score", edu.gpa() != null ? edu.gpa() : "");
                items.add(item);
            }
            Map<String, Object> content = new HashMap<>();
            content.put("items", items);
            drafts.add(new SectionDraft(SectionType.EDUCATION, "Học vấn", content, SOURCE_PROVIDER, 3));
        }

        // 4: Skills
        if (result.skills() != null && !result.skills().isEmpty()) {
            List<Map<String, Object>> items = new ArrayList<>();
            Map<String, Object> skillGroup = new HashMap<>();
            skillGroup.put("id", "sk-" + System.currentTimeMillis());
            skillGroup.put("name", "Kỹ năng chuyên môn");
            skillGroup.put("category", "Kỹ năng chuyên môn");
            skillGroup.put("description", String.join(", ", result.skills()));
            skillGroup.put("level", "Advanced");
            items.add(skillGroup);

            Map<String, Object> content = new HashMap<>();
            content.put("items", items);
            content.put("skills", result.skills());
            drafts.add(new SectionDraft(SectionType.SKILL, "Kỹ năng chuyên môn", content, SOURCE_PROVIDER, 4));
        }

        // 5: Projects
        if (result.projects() != null && !result.projects().isEmpty()) {
            List<Map<String, Object>> items = new ArrayList<>();
            for (int i = 0; i < result.projects().size(); i++) {
                ParsedProject proj = result.projects().get(i);
                Map<String, Object> item = new HashMap<>();
                item.put("id", "proj-" + System.currentTimeMillis() + "-" + i);
                item.put("title", proj.name() != null ? proj.name() : "Project");
                item.put("name", proj.name());
                item.put("role", "Thành viên dự án");
                item.put("link", proj.url() != null ? proj.url() : "");
                item.put("url", proj.url());
                String desc = (proj.description() != null ? proj.description() : "") +
                        (proj.technologies() != null && !proj.technologies().isEmpty() ? " (" + String.join(", ", proj.technologies()) + ")" : "");
                item.put("description", desc);
                item.put("technologies", proj.technologies() != null ? proj.technologies() : List.of());
                items.add(item);
            }
            Map<String, Object> content = new HashMap<>();
            content.put("items", items);
            drafts.add(new SectionDraft(SectionType.PROJECT, "Dự án tiêu biểu", content, SOURCE_PROVIDER, 5));
        }

        // 6: Certifications
        if (result.certifications() != null && !result.certifications().isEmpty()) {
            List<Map<String, Object>> items = new ArrayList<>();
            for (int i = 0; i < result.certifications().size(); i++) {
                ParsedCertification cert = result.certifications().get(i);
                Map<String, Object> item = new HashMap<>();
                item.put("id", "cert-" + System.currentTimeMillis() + "-" + i);
                item.put("name", cert.name() != null ? cert.name() : "Chứng chỉ");
                item.put("issuer", cert.issuer() != null ? cert.issuer() : "");
                item.put("year", cert.date() != null ? cert.date() : "2024");
                item.put("url", cert.url() != null ? cert.url() : "");
                items.add(item);
            }
            Map<String, Object> content = new HashMap<>();
            content.put("items", items);
            drafts.add(new SectionDraft(SectionType.CERTIFICATION, "Chứng chỉ & Giải thưởng", content, SOURCE_PROVIDER, 6));
        }

        return drafts;
    }
}
