package com.vitaezy.cvbuilder.repository;

import com.vitaezy.cvbuilder.entity.Section;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SectionRepository extends JpaRepository<Section, UUID> {
    List<Section> findByCvIdOrderByOrderIndexAsc(UUID cvId);
    Optional<Section> findByIdAndCvId(UUID id, UUID cvId);

    @Modifying
    @Query("UPDATE Section s SET s.orderIndex = :orderIndex WHERE s.id = :id AND s.cv.id = :cvId")
    void updateOrderIndex(@Param("id") UUID id, @Param("cvId") UUID cvId, @Param("orderIndex") int orderIndex);
}
