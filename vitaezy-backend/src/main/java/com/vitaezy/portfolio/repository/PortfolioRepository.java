package com.vitaezy.portfolio.repository;

import com.vitaezy.portfolio.entity.Portfolio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PortfolioRepository extends JpaRepository<Portfolio, UUID> {
    Optional<Portfolio> findBySlug(String slug);
    Optional<Portfolio> findByUserIdAndCvId(UUID userId, UUID cvId);
    List<Portfolio> findByUserId(UUID userId);
}
