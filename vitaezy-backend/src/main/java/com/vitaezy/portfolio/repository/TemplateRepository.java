package com.vitaezy.portfolio.repository;

import com.vitaezy.portfolio.entity.Template;
import com.vitaezy.portfolio.entity.TemplateCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TemplateRepository extends JpaRepository<Template, UUID> {
    List<Template> findByCategoryAndIsActiveTrue(TemplateCategory category);
    List<Template> findByIsActiveTrue();
    Optional<Template> findByName(String name);
    Optional<Template> findFirstByIsDefaultTrueAndIsActiveTrue();
}
