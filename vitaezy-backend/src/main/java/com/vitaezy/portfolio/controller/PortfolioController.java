package com.vitaezy.portfolio.controller;

import com.vitaezy.auth.config.UserPrincipal;
import com.vitaezy.portfolio.dto.CreatePortfolioRequest;
import com.vitaezy.portfolio.dto.PortfolioDetailDto;
import com.vitaezy.portfolio.dto.PortfolioDto;
import com.vitaezy.portfolio.dto.UpdatePortfolioRequest;
import com.vitaezy.portfolio.service.PortfolioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/portfolios")
@RequiredArgsConstructor
public class PortfolioController {

    private final PortfolioService portfolioService;

    @GetMapping
    public ResponseEntity<List<PortfolioDto>> getUserPortfolios(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(portfolioService.getUserPortfolios(userPrincipal.getId()));
    }

    @GetMapping("/check-slug")
    public ResponseEntity<java.util.Map<String, Object>> checkSlug(@RequestParam String slug) {
        boolean available = portfolioService.isSlugAvailable(slug);
        return ResponseEntity.ok(java.util.Map.of("slug", slug, "available", available));
    }

    @PostMapping
    public ResponseEntity<PortfolioDto> createPortfolio(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreatePortfolioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(portfolioService.createPortfolio(userPrincipal.getId(), request));
    }

    @GetMapping("/{portfolioId}")
    public ResponseEntity<PortfolioDto> getPortfolio(
            @PathVariable UUID portfolioId,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(portfolioService.getPortfolio(portfolioId, userPrincipal.getId()));
    }

    @GetMapping("/{portfolioId}/detail")
    public ResponseEntity<PortfolioDetailDto> getPortfolioDetail(
            @PathVariable UUID portfolioId,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(portfolioService.getPortfolioDetail(portfolioId, userPrincipal.getId()));
    }

    @PutMapping("/{portfolioId}")
    public ResponseEntity<PortfolioDto> updatePortfolio(
            @PathVariable UUID portfolioId,
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody UpdatePortfolioRequest request) {
        return ResponseEntity.ok(portfolioService.updatePortfolio(portfolioId, userPrincipal.getId(), request));
    }

    @DeleteMapping("/{portfolioId}")
    public ResponseEntity<Void> deletePortfolio(
            @PathVariable UUID portfolioId,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        portfolioService.deletePortfolio(portfolioId, userPrincipal.getId());
        return ResponseEntity.noContent().build();
    }
}
