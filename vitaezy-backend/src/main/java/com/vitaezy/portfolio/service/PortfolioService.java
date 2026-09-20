package com.vitaezy.portfolio.service;

import com.vitaezy.auth.entity.User;
import com.vitaezy.auth.repository.UserRepository;
import com.vitaezy.common.exception.ResourceNotFoundException;
import com.vitaezy.cvbuilder.dto.CvDto;
import com.vitaezy.cvbuilder.entity.Cv;
import com.vitaezy.cvbuilder.repository.CvRepository;
import com.vitaezy.portfolio.dto.CreatePortfolioRequest;
import com.vitaezy.portfolio.dto.PortfolioDetailDto;
import com.vitaezy.portfolio.dto.PortfolioDto;
import com.vitaezy.portfolio.dto.PublicPortfolioDto;
import com.vitaezy.portfolio.dto.TemplateDto;
import com.vitaezy.portfolio.dto.UpdatePortfolioRequest;
import com.vitaezy.portfolio.entity.Portfolio;
import com.vitaezy.portfolio.entity.Template;
import com.vitaezy.portfolio.repository.PortfolioRepository;
import com.vitaezy.portfolio.repository.TemplateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class PortfolioService {

    private final PortfolioRepository portfolioRepository;
    private final TemplateRepository templateRepository;
    private final CvRepository cvRepository;
    private final UserRepository userRepository;

    public PortfolioDto createPortfolio(UUID userId, CreatePortfolioRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        Cv cv = cvRepository.findById(request.cvId())
                .orElseThrow(() -> new ResourceNotFoundException("Cv", "id", request.cvId()));

        if (!cv.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("CV does not belong to user");
        }

        Template template = null;
        if (request.templateId() != null) {
            template = templateRepository.findById(request.templateId())
                    .orElseThrow(() -> new ResourceNotFoundException("Template", "id", request.templateId()));
        } else {
            template = templateRepository.findByName("Minimalist Pro").orElse(null);
        }

        String slug = request.slug() != null ? request.slug() : generateSlug(user.getName());

        Portfolio portfolio = new Portfolio();
        portfolio.setUser(user);
        portfolio.setCv(cv);
        portfolio.setTemplate(template);
        portfolio.setSlug(slug);
        portfolio.setThemeConfig(request.themeConfig() != null ? request.themeConfig() : new HashMap<>());
        portfolio.setPublic(false);
        
        Portfolio saved = portfolioRepository.save(portfolio);
        return PortfolioDto.from(saved);
    }

    public PortfolioDto updatePortfolio(UUID portfolioId, UUID userId, UpdatePortfolioRequest request) {
        Portfolio portfolio = portfolioRepository.findById(portfolioId)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "id", portfolioId));
        
        if (!portfolio.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Portfolio does not belong to user");
        }

        if (request.templateId() != null) {
            Template template = templateRepository.findById(request.templateId())
                    .orElseThrow(() -> new ResourceNotFoundException("Template", "id", request.templateId()));
            portfolio.setTemplate(template);
        }

        if (request.slug() != null) {
            portfolio.setSlug(request.slug());
        }

        if (request.themeConfig() != null) {
            portfolio.setThemeConfig(request.themeConfig());
        }

        if (request.isPublic() != null) {
            portfolio.setPublic(request.isPublic());
        }

        return PortfolioDto.from(portfolioRepository.save(portfolio));
    }

    @Transactional(readOnly = true)
    public PortfolioDto getPortfolio(UUID portfolioId, UUID userId) {
        Portfolio portfolio = portfolioRepository.findById(portfolioId)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "id", portfolioId));
        
        if (!portfolio.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Portfolio does not belong to user");
        }
        
        return PortfolioDto.from(portfolio);
    }

    @Transactional(readOnly = true)
    public PortfolioDetailDto getPortfolioDetail(UUID portfolioId, UUID userId) {
        Portfolio portfolio = portfolioRepository.findById(portfolioId)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "id", portfolioId));

        if (!portfolio.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Portfolio does not belong to user");
        }

        return new PortfolioDetailDto(
                portfolio.getId(),
                portfolio.getCv() != null ? portfolio.getCv().getId() : null,
                portfolio.getCv() != null ? portfolio.getCv().getTitle() : null,
                portfolio.getTemplate() != null ? portfolio.getTemplate().getId() : null,
                portfolio.getTemplate() != null ? portfolio.getTemplate().getName() : null,
                portfolio.getSlug(),
                portfolio.getThemeConfig(),
                portfolio.isPublic(),
                portfolio.getViewCount(),
                portfolio.getCv() != null ? CvDto.from(portfolio.getCv()) : null,
                portfolio.getTemplate() != null ? TemplateDto.from(portfolio.getTemplate()) : null,
                portfolio.getCreatedAt(),
                portfolio.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<PortfolioDto> getUserPortfolios(UUID userId) {
        return portfolioRepository.findByUserId(userId).stream()
                .map(PortfolioDto::from)
                .collect(Collectors.toList());
    }

    public PublicPortfolioDto getPublicPortfolio(String slug) {
        Portfolio portfolio = portfolioRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "slug", slug));
        
        if (!portfolio.isPublic()) {
            throw new IllegalArgumentException("Portfolio is not public");
        }

        portfolio.setViewCount(portfolio.getViewCount() + 1);
        portfolioRepository.save(portfolio);

        return new PublicPortfolioDto(
                portfolio.getSlug(),
                portfolio.getUser().getName(),
                portfolio.getUser().getAvatarUrl(),
                CvDto.from(portfolio.getCv()),
                TemplateDto.from(portfolio.getTemplate()),
                portfolio.getThemeConfig()
        );
    }

    public void deletePortfolio(UUID portfolioId, UUID userId) {
        Portfolio portfolio = portfolioRepository.findById(portfolioId)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "id", portfolioId));
        
        if (!portfolio.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Portfolio does not belong to user");
        }
        
        portfolioRepository.delete(portfolio);
    }

    public String generateSlug(String userName) {
        String baseSlug = userName.toLowerCase().replaceAll("[^a-z0-9]+", "-");
        String slug = baseSlug;
        int count = 1;
        while (portfolioRepository.findBySlug(slug).isPresent()) {
            slug = baseSlug + "-" + count++;
        }
        return slug;
    }
}
