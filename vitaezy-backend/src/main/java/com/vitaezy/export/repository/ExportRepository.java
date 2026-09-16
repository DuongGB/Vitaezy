package com.vitaezy.export.repository;

import com.vitaezy.export.entity.Export;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ExportRepository extends JpaRepository<Export, UUID> {
    List<Export> findByUserIdOrderByCreatedAtDesc(UUID userId);
    List<Export> findByCvIdOrderByCreatedAtDesc(UUID cvId);
}
