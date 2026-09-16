package com.vitaezy.export.dto;

import java.util.List;

public record JsonResumeDto(
        JsonResumeBasics basics,
        List<JsonResumeWork> work,
        List<JsonResumeEducation> education,
        List<JsonResumeSkill> skills,
        List<JsonResumeProject> projects,
        List<JsonResumeCertificate> certificates
) {
    public record JsonResumeBasics(
            String name,
            String label,
            String email,
            String phone,
            String url,
            String summary,
            JsonResumeLocation location,
            List<JsonResumeProfile> profiles
    ) {}

    public record JsonResumeLocation(
            String address,
            String postalCode,
            String city,
            String countryCode,
            String region
    ) {}

    public record JsonResumeProfile(
            String network,
            String username,
            String url
    ) {}

    public record JsonResumeWork(
            String company,
            String position,
            String url,
            String startDate,
            String endDate,
            String summary,
            List<String> highlights
    ) {}

    public record JsonResumeEducation(
            String institution,
            String url,
            String area,
            String studyType,
            String startDate,
            String endDate,
            String score,
            List<String> courses
    ) {}

    public record JsonResumeSkill(
            String name,
            String level,
            List<String> keywords
    ) {}

    public record JsonResumeProject(
            String name,
            String description,
            List<String> highlights,
            List<String> keywords,
            String startDate,
            String endDate,
            String url,
            List<String> roles
    ) {}

    public record JsonResumeCertificate(
            String name,
            String date,
            String issuer,
            String url
    ) {}
}
