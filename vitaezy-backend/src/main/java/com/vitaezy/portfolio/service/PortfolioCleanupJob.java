package com.vitaezy.portfolio.service;

import com.vitaezy.portfolio.config.PortfolioCleanupProperties;
import com.vitaezy.portfolio.repository.PortfolioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Scheduled job to purge abandoned, inactive portfolio drafts.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class PortfolioCleanupJob {

    private final PortfolioRepository portfolioRepository;
    private final PortfolioCleanupProperties properties;

    /**
     * Periodically cleans up private, unviewed portfolios that haven't been updated
     * for longer than the configured retention period (default: 90 days).
     *
     * @return the number of deleted records (useful for testing and monitoring)
     */
    @Scheduled(cron = "${app.portfolio.cleanup.cron:0 0 3 * * ?}")
    @Transactional
    public int cleanupAbandonedDrafts() {
        if (!properties.enabled()) {
            log.debug("Portfolio cleanup job is disabled via app.portfolio.cleanup.enabled.");
            return 0;
        }

        int retentionDays = properties.retentionDays();
        LocalDateTime thresholdDate = LocalDateTime.now().minusDays(retentionDays);

        log.info("Starting scheduled cleanup of abandoned portfolios older than {} days (updated before {})...",
                retentionDays, thresholdDate);

        int deletedCount = portfolioRepository.deleteAbandonedDrafts(thresholdDate);

        log.info("Completed scheduled cleanup. Deleted {} abandoned portfolios.", deletedCount);
        return deletedCount;
    }
}
