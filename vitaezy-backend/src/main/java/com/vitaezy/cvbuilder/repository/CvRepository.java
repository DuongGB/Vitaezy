package com.vitaezy.cvbuilder.repository;

import com.vitaezy.cvbuilder.entity.Cv;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.vitaezy.cvbuilder.dto.CvSummaryDto;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CvRepository extends JpaRepository<Cv, UUID> {
    List<Cv> findByUserIdOrderByUpdatedAtDesc(UUID userId);

    @Query("SELECT new com.vitaezy.cvbuilder.dto.CvSummaryDto(" +
           "c.id, c.title, c.targetPosition, c.status, COUNT(s.id), c.updatedAt) " +
           "FROM Cv c LEFT JOIN c.sections s " +
           "WHERE c.user.id = :userId " +
           "GROUP BY c.id, c.title, c.targetPosition, c.status, c.updatedAt " +
           "ORDER BY c.updatedAt DESC")
    List<CvSummaryDto> findSummariesByUserId(@Param("userId") UUID userId);

    Optional<Cv> findByIdAndUserId(UUID id, UUID userId);
    long countByUserId(UUID userId);
}
