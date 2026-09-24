package com.vitaezy.export.repository;

import com.vitaezy.export.entity.CvVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CvVersionRepository extends JpaRepository<CvVersion, UUID> {
    List<CvVersion> findByCvIdOrderByVersionNumberDesc(UUID cvId);
    
    Optional<CvVersion> findByCvIdAndVersionNumber(UUID cvId, int versionNumber);

    @Query("SELECT COALESCE(MAX(v.versionNumber), 0) FROM CvVersion v WHERE v.cv.id = :cvId")
    int findMaxVersionNumberByCvId(@Param("cvId") UUID cvId);
}
