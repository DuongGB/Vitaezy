package com.vitaezy.portfolio.repository;

import com.vitaezy.portfolio.entity.Portfolio;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PortfolioRepository extends JpaRepository<Portfolio, UUID> {
    
    @EntityGraph(attributePaths = {"cv", "template", "cv.sections", "user"})
    Optional<Portfolio> findBySlug(String slug);

    @EntityGraph(attributePaths = {"cv", "template", "cv.sections", "user"})
    Optional<Portfolio> findWithDetailsById(UUID id);

    Optional<Portfolio> findByUserIdAndCvId(UUID userId, UUID cvId);

    @EntityGraph(attributePaths = {"cv", "template"})
    List<Portfolio> findByUserId(UUID userId);

    @Modifying
    @Query("UPDATE Portfolio p SET p.viewCount = p.viewCount + 1 WHERE p.id = :id")
    void incrementViewCount(@Param("id") UUID id);

    @Modifying
    @Query("DELETE FROM Portfolio p WHERE p.isPublic = false AND p.viewCount = 0 AND p.updatedAt < :thresholdDate")
    int deleteAbandonedDrafts(@Param("thresholdDate") LocalDateTime thresholdDate);
}
