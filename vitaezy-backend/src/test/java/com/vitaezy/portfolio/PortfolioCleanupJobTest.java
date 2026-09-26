package com.vitaezy.portfolio;

import com.vitaezy.portfolio.config.PortfolioCleanupProperties;
import com.vitaezy.portfolio.repository.PortfolioRepository;
import com.vitaezy.portfolio.service.PortfolioCleanupJob;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PortfolioCleanupJobTest {

    @Mock
    private PortfolioRepository portfolioRepository;

    @Test
    @DisplayName("cleanupAbandonedDrafts deletes records when enabled")
    void testCleanupWhenEnabled() {
        PortfolioCleanupProperties properties = new PortfolioCleanupProperties(true, "0 0 3 * * ?", 90);
        when(portfolioRepository.deleteAbandonedDrafts(any(LocalDateTime.class))).thenReturn(5);

        PortfolioCleanupJob job = new PortfolioCleanupJob(portfolioRepository, properties);
        int deleted = job.cleanupAbandonedDrafts();

        assertEquals(5, deleted);
        verify(portfolioRepository, times(1)).deleteAbandonedDrafts(any(LocalDateTime.class));
    }

    @Test
    @DisplayName("cleanupAbandonedDrafts skips deletion when disabled")
    void testCleanupWhenDisabled() {
        PortfolioCleanupProperties properties = new PortfolioCleanupProperties(false, "0 0 3 * * ?", 90);

        PortfolioCleanupJob job = new PortfolioCleanupJob(portfolioRepository, properties);
        int deleted = job.cleanupAbandonedDrafts();

        assertEquals(0, deleted);
        verify(portfolioRepository, never()).deleteAbandonedDrafts(any(LocalDateTime.class));
    }
}
