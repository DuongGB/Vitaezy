package com.vitaezy.cvbuilder.repository;

import com.vitaezy.cvbuilder.entity.Cv;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CvRepository extends JpaRepository<Cv, UUID> {
    List<Cv> findByUserIdOrderByUpdatedAtDesc(UUID userId);
    Optional<Cv> findByIdAndUserId(UUID id, UUID userId);
    long countByUserId(UUID userId);
}
