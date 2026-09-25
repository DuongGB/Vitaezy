package com.vitaezy.portfolio.service;

import com.vitaezy.auth.entity.User;
import com.vitaezy.auth.repository.UserRepository;
import com.vitaezy.common.exception.ResourceNotFoundException;
import com.vitaezy.common.util.SlugUtils;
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
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service managing portfolio lifecycle, slug generation with Vietnamese normalization,
 * template assignment, and visibility.
 */
@Service
@RequiredArgsConstructor
@Transactional
public class PortfolioService {

    private static final Set<String> RESERVED_SLUGS = Set.of(
            "api", "admin", "login", "register", "dashboard", "templates",
            "portfolios", "cvs", "exports", "settings", "null", "undefined", "p", "check-slug"
    );

    private final PortfolioRepository portfolioRepository;
    private final TemplateRepository templateRepository;
    private final CvRepository cvRepository;
    private final UserRepository userRepository;

    /**
     * Creates a new portfolio linked to a user's CV.
     *
     * @param userId ID of the authenticated user
     * @param request CreatePortfolioRequest DTO
     * @return PortfolioDto of the newly created portfolio
     */
    public PortfolioDto createPortfolio(UUID userId, CreatePortfolioRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Cv cv = null;
        if (request.cvId() != null) {
            cv = cvRepository.findById(request.cvId())
                    .orElseThrow(() -> new ResourceNotFoundException("Cv", "id", request.cvId()));

            if (!cv.getUser().getId().equals(userId)) {
                throw new org.springframework.security.access.AccessDeniedException("CV không thuộc quyền sở hữu của người dùng");
            }
        }

        // Determine template (fallback hierarchy: requested -> default active -> Minimalist Pro -> any active)
        Template template = null;
        if (request.templateId() != null) {
            template = templateRepository.findById(request.templateId())
                    .orElseThrow(() -> new ResourceNotFoundException("Template", "id", request.templateId()));
        } else {
            template = templateRepository.findFirstByIsDefaultTrueAndIsActiveTrue()
                    .or(() -> templateRepository.findByName("Minimalist Pro"))
                    .or(() -> templateRepository.findByIsActiveTrue().stream().findFirst())
                    .orElse(null);
        }

        // Handle slug validation or automatic generation
        String slug;
        if (request.slug() != null && !request.slug().trim().isBlank()) {
            slug = SlugUtils.slugify(request.slug().trim());
            validateCustomSlug(slug);
            if (portfolioRepository.findBySlug(slug).isPresent()) {
                throw new IllegalArgumentException("Đường dẫn (slug) '" + slug + "' đã được sử dụng. Vui lòng chọn đường dẫn khác.");
            }
        } else {
            String baseName = null;
            if (request.themeConfig() != null && request.themeConfig().get("customName") instanceof String cn && !cn.isBlank()) {
                baseName = cn;
            } else if (cv != null && cv.getPersonalInfo() != null && cv.getPersonalInfo().get("fullName") instanceof String name && !name.isBlank()) {
                baseName = name;
            } else if (user.getName() != null && !user.getName().isBlank()) {
                baseName = user.getName();
            } else if (cv != null) {
                baseName = cv.getTitle();
            } else {
                baseName = template != null ? template.getName() : "portfolio";
            }
            slug = generateSlug(baseName);
        }

        Portfolio portfolio = new Portfolio();
        portfolio.setUser(user);
        portfolio.setCv(cv);
        portfolio.setTemplate(template);
        portfolio.setSlug(slug);
        portfolio.setThemeConfig(request.themeConfig() != null ? request.themeConfig() : new HashMap<>());
        portfolio.setPublic(Boolean.TRUE.equals(request.isPublic()));

        Portfolio saved = portfolioRepository.save(portfolio);
        return PortfolioDto.from(saved);
    }

    /**
     * Updates portfolio configuration, theme, template, or custom slug.
     */
    public PortfolioDto updatePortfolio(UUID portfolioId, UUID userId, UpdatePortfolioRequest request) {
        Portfolio portfolio = portfolioRepository.findById(portfolioId)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "id", portfolioId));

        if (!portfolio.getUser().getId().equals(userId)) {
            throw new org.springframework.security.access.AccessDeniedException("Portfolio không thuộc quyền sở hữu của người dùng");
        }

        if (request.templateId() != null) {
            Template template = templateRepository.findById(request.templateId())
                    .orElseThrow(() -> new ResourceNotFoundException("Template", "id", request.templateId()));
            portfolio.setTemplate(template);
        }

        if (request.slug() != null && !request.slug().trim().isBlank()) {
            String newSlug = SlugUtils.slugify(request.slug().trim());
            validateCustomSlug(newSlug);
            portfolioRepository.findBySlug(newSlug).ifPresent(existing -> {
                if (!existing.getId().equals(portfolio.getId())) {
                    throw new IllegalArgumentException("Đường dẫn (slug) '" + newSlug + "' đã được sử dụng. Vui lòng chọn đường dẫn khác.");
                }
            });
            portfolio.setSlug(newSlug);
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
            throw new org.springframework.security.access.AccessDeniedException("Portfolio không thuộc quyền sở hữu của người dùng");
        }

        return PortfolioDto.from(portfolio);
    }

    @Transactional(readOnly = true)
    public PortfolioDetailDto getPortfolioDetail(UUID portfolioId, UUID userId) {
        Portfolio portfolio = portfolioRepository.findWithDetailsById(portfolioId)
                .or(() -> portfolioRepository.findById(portfolioId))
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "id", portfolioId));

        if (!portfolio.getUser().getId().equals(userId)) {
            throw new org.springframework.security.access.AccessDeniedException("Portfolio không thuộc quyền sở hữu của người dùng");
        }

        String userName = resolveCandidateName(portfolio);
        String avatarUrl = resolveCandidateAvatar(portfolio);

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
                userName,
                avatarUrl,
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

    @Transactional
    public PublicPortfolioDto getPublicPortfolio(String slug) {
        Portfolio portfolio = portfolioRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "slug", slug));

        if (!portfolio.isPublic()) {
            throw new org.springframework.security.access.AccessDeniedException("Portfolio này hiện đang ở chế độ riêng tư");
        }

        portfolio.setViewCount(portfolio.getViewCount() + 1);
        portfolioRepository.incrementViewCount(portfolio.getId());

        String candidateName = resolveCandidateName(portfolio);
        String candidateAvatar = resolveCandidateAvatar(portfolio);

        return new PublicPortfolioDto(
                portfolio.getSlug(),
                candidateName,
                candidateAvatar,
                portfolio.getCv() != null ? CvDto.from(portfolio.getCv()) : null,
                portfolio.getTemplate() != null ? TemplateDto.from(portfolio.getTemplate()) : null,
                portfolio.getThemeConfig()
        );
    }

    /**
     * Resolves the candidate display name, prioritizing themeConfig customName, then CV personalInfo, user name or CV title.
     */
    private String resolveCandidateName(Portfolio portfolio) {
        if (portfolio.getThemeConfig() != null && portfolio.getThemeConfig().get("customName") instanceof String cn && !cn.isBlank()) {
            return cn;
        }
        if (portfolio.getCv() != null && portfolio.getCv().getPersonalInfo() != null) {
            Object fn = portfolio.getCv().getPersonalInfo().get("fullName");
            if (fn instanceof String s && !s.isBlank()) {
                return s;
            }
        }
        if (portfolio.getUser() != null && portfolio.getUser().getName() != null && !portfolio.getUser().getName().isBlank()) {
            return portfolio.getUser().getName();
        }
        if (portfolio.getCv() != null && portfolio.getCv().getTitle() != null) {
            return portfolio.getCv().getTitle();
        }
        return "Ứng viên Vitaezy";
    }

    /**
     * Resolves the candidate avatar URL.
     * STRICT RULE: ONLY returns avatar if the template allows photos!
     * Prioritizes themeConfig customAvatarUrl, then CV personalInfo avatarUrl.
     * NEVER fall back to the account User avatar if the CV does not have a photo.
     */
    private String resolveCandidateAvatar(Portfolio portfolio) {
        boolean showPhoto = true;
        if (portfolio.getTemplate() != null && portfolio.getTemplate().getLayoutConfig() != null) {
            Object showPhotoVal = portfolio.getTemplate().getLayoutConfig().get("showPhoto");
            if (showPhotoVal instanceof Boolean b && !b) {
                showPhoto = false;
            }
        }

        if (!showPhoto) {
            return null;
        }

        if (portfolio.getThemeConfig() != null && portfolio.getThemeConfig().get("customAvatarUrl") instanceof String av && !av.isBlank()) {
            return av;
        }

        if (portfolio.getCv() != null && portfolio.getCv().getPersonalInfo() != null) {
            Object av = portfolio.getCv().getPersonalInfo().get("avatarUrl");
            if (av instanceof String s && !s.isBlank()) {
                return s;
            }
        }

        // If CV has no photo, DO NOT fall back to account user avatar!
        return null;
    }

    public void deletePortfolio(UUID portfolioId, UUID userId) {
        Portfolio portfolio = portfolioRepository.findById(portfolioId)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "id", portfolioId));

        if (!portfolio.getUser().getId().equals(userId)) {
            throw new org.springframework.security.access.AccessDeniedException("Portfolio không thuộc quyền sở hữu của người dùng");
        }

        portfolioRepository.delete(portfolio);
    }

    /**
     * Checks whether a candidate slug is valid and currently available.
     *
     * @param rawSlug The slug candidate to check
     * @return true if available, false otherwise
     */
    @Transactional(readOnly = true)
    public boolean isSlugAvailable(String rawSlug) {
        if (rawSlug == null || rawSlug.trim().isBlank()) {
            return false;
        }
        String cleanSlug = SlugUtils.slugify(rawSlug.trim());
        if (cleanSlug.length() < 3 || cleanSlug.length() > 100) {
            return false;
        }
        if (RESERVED_SLUGS.contains(cleanSlug)) {
            return false;
        }
        return portfolioRepository.findBySlug(cleanSlug).isEmpty();
    }

    /**
     * Generates a unique URL-friendly slug based on a name or title.
     *
     * @param baseName Name or string to base slug on
     * @return Unique slug
     */
    public String generateSlug(String baseName) {
        String baseSlug = SlugUtils.slugify(baseName);
        if (baseSlug.isBlank() || RESERVED_SLUGS.contains(baseSlug)) {
            baseSlug = "portfolio";
        }
        if (portfolioRepository.findBySlug(baseSlug).isEmpty() && !RESERVED_SLUGS.contains(baseSlug)) {
            return baseSlug;
        }
        // If collision, generate compact unique random suffix to ensure O(1) query performance
        String randomSuffix = UUID.randomUUID().toString().substring(0, 6);
        String candidate = baseSlug + "-" + randomSuffix;
        if (portfolioRepository.findBySlug(candidate).isEmpty() && !RESERVED_SLUGS.contains(candidate)) {
            return candidate;
        }
        return baseSlug + "-" + (System.currentTimeMillis() % 1000000);
    }

    private void validateCustomSlug(String slug) {
        if (slug.length() < 3) {
            throw new IllegalArgumentException("Đường dẫn (slug) phải có ít nhất 3 ký tự hợp lệ");
        }
        if (slug.length() > 100) {
            throw new IllegalArgumentException("Đường dẫn (slug) không được vượt quá 100 ký tự");
        }
        if (RESERVED_SLUGS.contains(slug)) {
            throw new IllegalArgumentException("Đường dẫn (slug) '" + slug + "' là từ khóa hệ thống. Vui lòng chọn đường dẫn khác.");
        }
    }
}
