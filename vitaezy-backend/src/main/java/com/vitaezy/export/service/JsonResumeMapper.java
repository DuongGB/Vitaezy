package com.vitaezy.export.service;

import com.vitaezy.cvbuilder.entity.Cv;
import com.vitaezy.cvbuilder.entity.Section;
import com.vitaezy.importproviders.model.SectionType;
import com.vitaezy.export.dto.JsonResumeDto;
import com.vitaezy.auth.entity.User;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@Component
public class JsonResumeMapper {

    public JsonResumeDto mapToJsonResume(Cv cv, User user) {
        JsonResumeDto.JsonResumeBasics basics = extractBasics(cv, user);
        List<JsonResumeDto.JsonResumeWork> work = new ArrayList<>();
        List<JsonResumeDto.JsonResumeEducation> education = new ArrayList<>();
        List<JsonResumeDto.JsonResumeSkill> skills = new ArrayList<>();
        List<JsonResumeDto.JsonResumeProject> projects = new ArrayList<>();
        List<JsonResumeDto.JsonResumeCertificate> certificates = new ArrayList<>();

        for (Section section : cv.getSections()) {
            if (!section.isVisible() || section.getContent() == null) continue;

            if (section.getType() == SectionType.EXPERIENCE) {
                work.addAll(parseWork(section.getContent()));
            } else if (section.getType() == SectionType.EDUCATION) {
                education.addAll(parseEducation(section.getContent()));
            } else if (section.getType() == SectionType.SKILL) {
                skills.addAll(parseSkills(section.getContent()));
            } else if (section.getType() == SectionType.PROJECT) {
                projects.addAll(parseProjects(section.getContent()));
            } else if (section.getType() == SectionType.CERTIFICATION) {
                certificates.addAll(parseCertificates(section.getContent()));
            }
        }

        return new JsonResumeDto(basics, work, education, skills, projects, certificates);
    }

    private JsonResumeDto.JsonResumeBasics extractBasics(Cv cv, User user) {
        // Extract basic info, potentially from CUSTOM section representing Personal Info
        String email = user.getEmail();
        String name = user.getName() != null ? user.getName() : "Anonymous";
        String phone = "";
        String summary = "";
        String locationStr = "";
        
        for (Section section : cv.getSections()) {
            if (section.getType() == SectionType.CUSTOM && "Personal Info".equalsIgnoreCase(section.getTitle())) {
                Map<String, Object> content = section.getContent();
                if (content.containsKey("phone")) phone = String.valueOf(content.get("phone"));
                if (content.containsKey("summary")) summary = String.valueOf(content.get("summary"));
                if (content.containsKey("location")) locationStr = String.valueOf(content.get("location"));
            }
        }

        JsonResumeDto.JsonResumeLocation location = new JsonResumeDto.JsonResumeLocation(locationStr, "", "", "", "");
        
        return new JsonResumeDto.JsonResumeBasics(
                name, cv.getTargetPosition(), email, phone, "", summary, location, Collections.emptyList()
        );
    }

    private List<JsonResumeDto.JsonResumeWork> parseWork(Map<String, Object> content) {
        List<JsonResumeDto.JsonResumeWork> list = new ArrayList<>();
        if (content.containsKey("items")) {
            List<Map<String, Object>> items = (List<Map<String, Object>>) content.get("items");
            for (Map<String, Object> item : items) {
                list.add(new JsonResumeDto.JsonResumeWork(
                        (String) item.get("company"),
                        (String) item.get("position"),
                        "",
                        (String) item.get("startDate"),
                        (String) item.get("endDate"),
                        (String) item.get("description"),
                        Collections.emptyList()
                ));
            }
        }
        return list;
    }

    private List<JsonResumeDto.JsonResumeEducation> parseEducation(Map<String, Object> content) {
        List<JsonResumeDto.JsonResumeEducation> list = new ArrayList<>();
        if (content.containsKey("items")) {
            List<Map<String, Object>> items = (List<Map<String, Object>>) content.get("items");
            for (Map<String, Object> item : items) {
                list.add(new JsonResumeDto.JsonResumeEducation(
                        (String) item.get("institution"),
                        "",
                        (String) item.get("fieldOfStudy"),
                        (String) item.get("degree"),
                        (String) item.get("startDate"),
                        (String) item.get("endDate"),
                        (String) item.get("gpa"),
                        Collections.emptyList()
                ));
            }
        }
        return list;
    }

    private List<JsonResumeDto.JsonResumeSkill> parseSkills(Map<String, Object> content) {
        List<JsonResumeDto.JsonResumeSkill> list = new ArrayList<>();
        if (content.containsKey("items")) {
            List<Map<String, Object>> items = (List<Map<String, Object>>) content.get("items");
            for (Map<String, Object> item : items) {
                list.add(new JsonResumeDto.JsonResumeSkill(
                        (String) item.get("name"),
                        (String) item.get("level"),
                        Collections.emptyList()
                ));
            }
        }
        return list;
    }

    private List<JsonResumeDto.JsonResumeProject> parseProjects(Map<String, Object> content) {
        List<JsonResumeDto.JsonResumeProject> list = new ArrayList<>();
        if (content.containsKey("items")) {
            List<Map<String, Object>> items = (List<Map<String, Object>>) content.get("items");
            for (Map<String, Object> item : items) {
                list.add(new JsonResumeDto.JsonResumeProject(
                        (String) item.get("name"),
                        (String) item.get("description"),
                        Collections.emptyList(),
                        Collections.emptyList(),
                        (String) item.get("startDate"),
                        (String) item.get("endDate"),
                        (String) item.get("url"),
                        Collections.singletonList((String) item.get("role"))
                ));
            }
        }
        return list;
    }

    private List<JsonResumeDto.JsonResumeCertificate> parseCertificates(Map<String, Object> content) {
        List<JsonResumeDto.JsonResumeCertificate> list = new ArrayList<>();
        if (content.containsKey("items")) {
            List<Map<String, Object>> items = (List<Map<String, Object>>) content.get("items");
            for (Map<String, Object> item : items) {
                list.add(new JsonResumeDto.JsonResumeCertificate(
                        (String) item.get("name"),
                        (String) item.get("date"),
                        (String) item.get("issuer"),
                        (String) item.get("url")
                ));
            }
        }
        return list;
    }
}
