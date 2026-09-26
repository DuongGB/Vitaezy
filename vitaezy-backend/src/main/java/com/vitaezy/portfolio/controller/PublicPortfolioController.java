package com.vitaezy.portfolio.controller;

import com.vitaezy.portfolio.dto.PublicPortfolioDto;
import com.vitaezy.portfolio.service.PortfolioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/v1/p")
@RequiredArgsConstructor
public class PublicPortfolioController {

    private final PortfolioService portfolioService;

    @GetMapping("/check-slug")
    public ResponseEntity<Map<String, Object>> checkSlugAvailability(@RequestParam String slug) {
        boolean available = portfolioService.isSlugAvailable(slug);
        return ResponseEntity.ok(Map.of("slug", slug, "available", available));
    }

    @GetMapping("/{slug}")
    public ResponseEntity<PublicPortfolioDto> getPublicPortfolio(@PathVariable String slug) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.maxAge(60, TimeUnit.SECONDS).cachePublic())
                .body(portfolioService.getPublicPortfolio(slug));
    }
}
