package com.vitaezy.portfolio.controller;

import com.vitaezy.portfolio.dto.PublicPortfolioDto;
import com.vitaezy.portfolio.service.PortfolioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/p")
@RequiredArgsConstructor
public class PublicPortfolioController {

    private final PortfolioService portfolioService;

    @GetMapping("/{slug}")
    public ResponseEntity<PublicPortfolioDto> getPublicPortfolio(@PathVariable String slug) {
        return ResponseEntity.ok(portfolioService.getPublicPortfolio(slug));
    }
}
