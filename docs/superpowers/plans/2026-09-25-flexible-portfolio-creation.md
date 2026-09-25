# Kế hoạch Triển khai: Khởi tạo Portfolio Linh hoạt & Chế độ Khách vãng lai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cho phép cả Khách vãng lai (Guest) và Người dùng đã đăng nhập tạo Portfolio linh hoạt bằng cách Import CV (PDF/DOCX) hoặc tự thêm/chỉnh từng components từ Template mẫu, gỡ bỏ ràng buộc bắt buộc phải có sẵn CV.

**Architecture:** 
1. Backend PostgreSQL chuyển cột `cv_id` trong `portfolios` sang `NULLABLE`, lưu trữ toàn bộ components độc lập trong cột `theme_config` JSONB (`customSections`, `customName`, `customPosition`, `customBio`, `customAvatarUrl`).
2. Frontend sử dụng Zustand `useGuestPortfolioStore` lưu dữ liệu nháp tại `localStorage` cho Khách vãng lai, mở route `/portfolios/studio` trải nghiệm không cần đăng nhập.
3. Tích hợp AI Parser `/api/v1/cv-parser/parse-file` kéo thả upload tệp CV để tự động bóc tách thành components và tự động di chuyển (auto-migrate) dữ liệu nháp lên tài khoản sau khi khách đăng nhập.

**Tech Stack:** Spring Boot 3, Java 21, PostgreSQL 16 (JSONB), Flyway, React 18, TypeScript, TailwindCSS, Zustand (persist middleware), TanStack Query.

**Spec:** [`docs/superpowers/specs/2026-09-25-flexible-portfolio-creation-design.md`](file:///e:/Vitaezy/docs/superpowers/specs/2026-09-25-flexible-portfolio-creation-design.md)

## Global Constraints

- Backend base package: `com.vitaezy.portfolio`
- Java 21 conventions: DTOs as Java records, constructor injection, no field `@Autowired`.
- Database: Tên migration mới phải tiếp nối thứ tự: `V8__make_portfolio_cv_id_nullable.sql`.
- Frontend conventions: TypeScript strict mode (no `any`), TailwindCSS utility classes, Zustand for local persistent guest state, TanStack Query for remote state.
- File encoding: UTF-8, Line endings: LF.

## Review Focus

1. **NullPointer khi Portfolio không có CV (`cv == null`)**: Đảm bảo `PublicPortfolioDto`, `PortfolioDetailDto`, và renderer phía client không bao giờ bị crash khi `cv` là `null`.
2. **Slug Collision khi Khách Migrate lên Tài khoản**: Nếu slug nháp của khách trùng với slug đã có trên server, hệ thống phải tự động thêm hậu tố ngẫu nhiên thay vì báo lỗi 500/400.
3. **Mất Dữ liệu Khách khi Chuyển Đổi Template**: Khi khách chuyển đổi template trong Studio, dữ liệu nội dung (`customSections`, `customName`) đã nhập phải được giữ nguyên.
4. **Xử lý Tệp Tải lên Hỏng/Không Text Layer**: Kéo thả tệp PDF dạng ảnh scan phải hiển thị thông báo lỗi rõ ràng, không làm treo giao diện.
5. **Đồng bộ Dọn dẹp Bản nháp sau khi Đăng nhập**: Sau khi migrate thành công tại `CallbackPage.tsx`, phải dọn dẹp sạch `localStorage` và `sessionStorage` để tránh tạo trùng lặp lần đăng nhập sau.

---

### Task 1: Database Migration & Backend Entity / DTOs Update

**Files:**
- Create: `vitaezy-backend/src/main/resources/db/migration/V8__make_portfolio_cv_id_nullable.sql`
- Modify: `vitaezy-backend/src/main/java/com/vitaezy/portfolio/entity/Portfolio.java`
- Modify: `vitaezy-backend/src/main/java/com/vitaezy/portfolio/dto/CreatePortfolioRequest.java`
- Modify: `vitaezy-backend/src/main/java/com/vitaezy/portfolio/dto/PublicPortfolioDto.java`
- Modify: `vitaezy-backend/src/main/java/com/vitaezy/portfolio/dto/PortfolioDetailDto.java`

**Interfaces:**
- Consumes: PostgreSQL schema `portfolios`
- Produces: `CreatePortfolioRequest(UUID cvId, UUID templateId, String slug, Map<String, Object> themeConfig, Boolean isPublic)` với `cvId` là nullable.

- [ ] **Step 1: Viết migration script V8 cho database**

Tạo `vitaezy-backend/src/main/resources/db/migration/V8__make_portfolio_cv_id_nullable.sql`:
```sql
-- Cho phép cv_id mang giá trị NULL để hỗ trợ Portfolio độc lập
ALTER TABLE portfolios ALTER COLUMN cv_id DROP NOT NULL;

-- Cập nhật ràng buộc khóa ngoại: khi CV bị xoá, gán cv_id = NULL
ALTER TABLE portfolios DROP CONSTRAINT IF EXISTS portfolios_cv_id_fkey;
ALTER TABLE portfolios ADD CONSTRAINT portfolios_cv_id_fkey 
    FOREIGN KEY (cv_id) REFERENCES cvs(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_portfolios_cv_id_nullable ON portfolios(cv_id);
```

- [ ] **Step 2: Cập nhật Entity `Portfolio.java`**

Sửa dòng 25-26 trong `Portfolio.java`:
```java
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cv_id", nullable = true)
    private Cv cv;
```

- [ ] **Step 3: Cập nhật DTO `CreatePortfolioRequest.java`**

Bỏ `@NotNull` trên `cvId`, cho phép `cvId` là null:
```java
package com.vitaezy.portfolio.dto;

import jakarta.validation.constraints.Size;
import java.util.Map;
import java.util.UUID;

public record CreatePortfolioRequest(
        UUID cvId,
        UUID templateId,
        @Size(max = 100, message = "Slug tối đa 100 ký tự")
        String slug,
        Map<String, Object> themeConfig,
        Boolean isPublic
) {
}
```

- [ ] **Step 4: Cập nhật `PublicPortfolioDto.java` và `PortfolioDetailDto.java`**

Đảm bảo `cv` có thể là `null` mà không gây lỗi serialize.
Trong `PublicPortfolioDto.java`:
```java
package com.vitaezy.portfolio.dto;

import com.vitaezy.cvbuilder.dto.CvDto;
import java.util.Map;

public record PublicPortfolioDto(
        String slug,
        String userName,
        String userAvatar,
        CvDto cv,
        TemplateDto template,
        Map<String, Object> themeConfig
) {
}
```

- [ ] **Step 5: Kiểm tra biên dịch Backend**

Chạy: `./gradlew compileJava` tại `vitaezy-backend`
Kỳ vọng: BUILD SUCCESSFUL.

- [ ] **Step 6: Commit Task 1**

```bash
git add vitaezy-backend/src/main/resources/db/migration/V8__make_portfolio_cv_id_nullable.sql \
        vitaezy-backend/src/main/java/com/vitaezy/portfolio/entity/Portfolio.java \
        vitaezy-backend/src/main/java/com/vitaezy/portfolio/dto/CreatePortfolioRequest.java \
        vitaezy-backend/src/main/java/com/vitaezy/portfolio/dto/PublicPortfolioDto.java
git commit -m "feat(portfolio): make cv_id nullable in database and DTOs"
```

---

### Task 2: Cập nhật Backend PortfolioService & Thêm Unit Test

**Files:**
- Modify: `vitaezy-backend/src/main/java/com/vitaezy/portfolio/service/PortfolioService.java`
- Modify: `vitaezy-backend/src/test/java/com/vitaezy/portfolio/service/PortfolioServiceTest.java`

**Interfaces:**
- Consumes: `CreatePortfolioRequest` với `cvId = null` hoặc `cvId != null`
- Produces: `PortfolioDto` và `PublicPortfolioDto` hoạt động an toàn với `cv == null`

- [ ] **Step 1: Viết test cho trường hợp tạo Portfolio không có CV**

Thêm test case vào `PortfolioServiceTest.java`:
```java
@Test
@DisplayName("createPortfolio - Cho phép tạo portfolio thành công khi cvId là null")
void createPortfolio_WithoutCv_Success() {
    UUID userId = UUID.randomUUID();
    User user = new User();
    user.setId(userId);
    user.setName("Nguyễn Văn A");

    CreatePortfolioRequest request = new CreatePortfolioRequest(
            null,
            null,
            "nguyen-van-a-portfolio",
            Map.of("customName", "Nguyễn Văn A", "customPosition", "Software Engineer"),
            true
    );

    when(userRepository.findById(userId)).thenReturn(Optional.of(user));
    when(templateRepository.findFirstByIsDefaultTrueAndIsActiveTrue()).thenReturn(Optional.of(defaultTemplate));
    when(portfolioRepository.findBySlug(anyString())).thenReturn(Optional.empty());
    when(portfolioRepository.save(any(Portfolio.class))).thenAnswer(i -> {
        Portfolio p = i.getArgument(0);
        p.setId(UUID.randomUUID());
        return p;
    });

    PortfolioDto result = portfolioService.createPortfolio(userId, request);

    assertThat(result).isNotNull();
    assertThat(result.cvId()).isNull();
    assertThat(result.slug()).isEqualTo("nguyen-van-a-portfolio");
}
```

- [ ] **Step 2: Chạy test để xác nhận test thất bại (Red phase)**

Chạy: `./gradlew test --tests "com.vitaezy.portfolio.service.PortfolioServiceTest.createPortfolio_WithoutCv_Success"`
Kỳ vọng: FAIL (do `PortfolioService` hiện tại đang gọi `cvRepository.findById(request.cvId())`).

- [ ] **Step 3: Cập nhật `createPortfolio` trong `PortfolioService.java`**

Cập nhật phương thức `createPortfolio`:
```java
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
```

- [ ] **Step 4: Cập nhật `resolveCandidateName`, `resolveCandidateAvatar`, và `getPublicPortfolio`**

Đảm bảo an toàn không bị NPE khi `portfolio.getCv() == null`:
```java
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

private String resolveCandidateAvatar(Portfolio portfolio) {
    boolean showPhoto = true;
    if (portfolio.getTemplate() != null && portfolio.getTemplate().getLayoutConfig() != null) {
        Object sp = portfolio.getTemplate().getLayoutConfig().get("showPhoto");
        if (sp instanceof Boolean b && !b) {
            showPhoto = false;
        }
    }
    if (!showPhoto) return null;

    if (portfolio.getThemeConfig() != null && portfolio.getThemeConfig().get("customAvatarUrl") instanceof String av && !av.isBlank()) {
        return av;
    }
    if (portfolio.getCv() != null && portfolio.getCv().getPersonalInfo() != null) {
        Object av = portfolio.getCv().getPersonalInfo().get("avatarUrl");
        if (av instanceof String s && !s.isBlank()) {
            return s;
        }
    }
    return null;
}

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
```

- [ ] **Step 5: Chạy lại toàn bộ Unit Tests**

Chạy: `./gradlew test` tại `vitaezy-backend`
Kỳ vọng: All tests pass.

- [ ] **Step 6: Commit Task 2**

```bash
git add vitaezy-backend/src/main/java/com/vitaezy/portfolio/service/PortfolioService.java \
        vitaezy-backend/src/test/java/com/vitaezy/portfolio/service/PortfolioServiceTest.java
git commit -m "feat(portfolio): support creating standalone portfolios without CV"
```

---

### Task 3: Zustand Store cho Khách vãng lai (`useGuestPortfolioStore.ts`)

**Files:**
- Create: `vitaezy-frontend/src/features/portfolio/hooks/useGuestPortfolioStore.ts`
- Create: `vitaezy-frontend/src/features/portfolio/hooks/__tests__/useGuestPortfolioStore.test.ts`

**Interfaces:**
- Produces: `useGuestPortfolioStore` hook với các phương thức quản lý state lưu trong `localStorage` (`vitaezy_guest_portfolio_draft`).

- [ ] **Step 1: Viết test cho `useGuestPortfolioStore`**

Tạo `vitaezy-frontend/src/features/portfolio/hooks/__tests__/useGuestPortfolioStore.test.ts`:
```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useGuestPortfolioStore } from '../useGuestPortfolioStore';

describe('useGuestPortfolioStore', () => {
  beforeEach(() => {
    useGuestPortfolioStore.getState().resetDraft();
  });

  it('khởi tạo store với giá trị mặc định', () => {
    const state = useGuestPortfolioStore.getState();
    expect(state.slug).toBe('');
    expect(state.isDirty).toBe(false);
  });

  it('cho phép thêm và cập nhật section độc lập', () => {
    const store = useGuestPortfolioStore.getState();
    store.addSection({
      id: 'sec-1',
      type: 'PROJECT',
      title: 'Dự án mẫu',
      content: { items: [] },
      orderIndex: 0,
      visible: true
    });

    const updated = useGuestPortfolioStore.getState();
    expect(updated.themeConfig.customSections?.length).toBe(1);
    expect(updated.themeConfig.customSections?.[0].title).toBe('Dự án mẫu');
    expect(updated.isDirty).toBe(true);
  });
});
```

- [ ] **Step 2: Chạy test để xác nhận fail**

Chạy: `npm run test useGuestPortfolioStore.test.ts` tại `vitaezy-frontend`
Kỳ vọng: FAIL (store chưa tồn tại).

- [ ] **Step 3: Triển khai `useGuestPortfolioStore.ts`**

Tạo `vitaezy-frontend/src/features/portfolio/hooks/useGuestPortfolioStore.ts`:
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Section, Template, ThemeConfig } from '@/types';

export const defaultGuestThemeConfig: ThemeConfig = {
  primaryColor: '#2563eb',
  secondaryColor: '#06b6d4',
  backgroundColor: '#ffffff',
  textColor: '#1f2937',
  fontFamily: "'Inter', sans-serif",
  headingFontFamily: "'Inter', sans-serif",
  fontSize: 'medium',
  customName: 'Ứng viên Vitaezy',
  customPosition: 'Chuyên gia chuyên môn',
  customBio: '',
  customSections: [],
  sectionOrder: [],
  sectionVisibility: {},
};

export interface GuestPortfolioState {
  templateId: string;
  template: Template | null;
  themeConfig: ThemeConfig;
  slug: string;
  isPublic: boolean;
  isDirty: boolean;

  // Actions
  initFromTemplate: (template: Template) => void;
  initFromParsedCv: (parsedSections: Section[], personalInfo: any, template?: Template) => void;
  updateThemeConfig: (config: Partial<ThemeConfig>) => void;
  setTemplateId: (id: string, template?: Template) => void;
  setSlug: (slug: string) => void;
  setIsPublic: (isPublic: boolean) => void;
  addSection: (section: Section) => void;
  removeSection: (sectionId: string) => void;
  updateSection: (sectionId: string, updated: Partial<Section>) => void;
  reorderSections: (newOrder: string[]) => void;
  resetDraft: () => void;
}

export const useGuestPortfolioStore = create<GuestPortfolioState>()(
  persist(
    (set, get) => ({
      templateId: '',
      template: null,
      themeConfig: defaultGuestThemeConfig,
      slug: '',
      isPublic: true,
      isDirty: false,

      initFromTemplate: (template: Template) => {
        set({
          templateId: template.id,
          template,
          themeConfig: {
            ...defaultGuestThemeConfig,
            customSections: [],
          },
          isDirty: true,
        });
      },

      initFromParsedCv: (parsedSections: Section[], personalInfo: any, template?: Template) => {
        set((state) => ({
          templateId: template ? template.id : state.templateId,
          template: template || state.template,
          themeConfig: {
            ...state.themeConfig,
            customName: personalInfo?.fullName || state.themeConfig.customName,
            customPosition: personalInfo?.targetPosition || personalInfo?.role || state.themeConfig.customPosition,
            customBio: personalInfo?.summary || state.themeConfig.customBio,
            customSections: parsedSections,
            sectionOrder: parsedSections.map((s) => s.id),
          },
          isDirty: true,
        }));
      },

      updateThemeConfig: (newConfig: Partial<ThemeConfig>) => {
        set((state) => ({
          themeConfig: { ...state.themeConfig, ...newConfig },
          isDirty: true,
        }));
      },

      setTemplateId: (id: string, template?: Template) => {
        set({ templateId: id, template: template || null, isDirty: true });
      },

      setSlug: (slug: string) => set({ slug, isDirty: true }),

      setIsPublic: (isPublic: boolean) => set({ isPublic, isDirty: true }),

      addSection: (section: Section) => {
        set((state) => {
          const currentSections = state.themeConfig.customSections || [];
          const updated = [...currentSections, section];
          return {
            themeConfig: {
              ...state.themeConfig,
              customSections: updated,
              sectionOrder: [...(state.themeConfig.sectionOrder || []), section.id],
            },
            isDirty: true,
          };
        });
      },

      removeSection: (sectionId: string) => {
        set((state) => {
          const currentSections = state.themeConfig.customSections || [];
          const updated = currentSections.filter((s) => s.id !== sectionId);
          return {
            themeConfig: {
              ...state.themeConfig,
              customSections: updated,
              sectionOrder: (state.themeConfig.sectionOrder || []).filter((id) => id !== sectionId),
            },
            isDirty: true,
          };
        });
      },

      updateSection: (sectionId: string, updated: Partial<Section>) => {
        set((state) => {
          const currentSections = state.themeConfig.customSections || [];
          const updatedSections = currentSections.map((s) =>
            s.id === sectionId ? { ...s, ...updated } : s
          );
          return {
            themeConfig: {
              ...state.themeConfig,
              customSections: updatedSections,
            },
            isDirty: true,
          };
        });
      },

      reorderSections: (newOrder: string[]) => {
        set((state) => ({
          themeConfig: {
            ...state.themeConfig,
            sectionOrder: newOrder,
          },
          isDirty: true,
        }));
      },

      resetDraft: () => {
        set({
          templateId: '',
          template: null,
          themeConfig: defaultGuestThemeConfig,
          slug: '',
          isPublic: true,
          isDirty: false,
        });
      },
    }),
    {
      name: 'vitaezy_guest_portfolio_draft',
    }
  )
);
```

- [ ] **Step 4: Chạy lại test để xác nhận pass**

Chạy: `npm run test useGuestPortfolioStore.test.ts`
Kỳ vọng: PASS.

- [ ] **Step 5: Commit Task 3**

```bash
git add vitaezy-frontend/src/features/portfolio/hooks/useGuestPortfolioStore.ts \
        vitaezy-frontend/src/features/portfolio/hooks/__tests__/useGuestPortfolioStore.test.ts
git commit -m "feat(portfolio): create persistent useGuestPortfolioStore for guest users"
```

---

### Task 4: Hook Import CV & Component Kéo Thả Upload File

**Files:**
- Create: `vitaezy-frontend/src/features/portfolio/hooks/usePortfolioImport.ts`
- Create: `vitaezy-frontend/src/features/portfolio/components/ImportCvDropzone.tsx`

**Interfaces:**
- Consumes: API `POST /api/v1/cv-parser/parse-file` (MultipartFile)
- Produces: `parsedSections: Section[]`, `personalInfo: any`, `isParsing: boolean`, `parseError: string | null`

- [ ] **Step 1: Tạo hook `usePortfolioImport.ts`**

Tạo `vitaezy-frontend/src/features/portfolio/hooks/usePortfolioImport.ts`:
```ts
import { useState } from 'react';
import apiClient from '@/shared/api/apiClient';
import { Section, SectionType } from '@/types';
import { notify } from '@/shared/lib/notify';

interface ParseResult {
  sections: Section[];
  personalInfo: {
    fullName?: string;
    email?: string;
    phone?: string;
    summary?: string;
    targetPosition?: string;
  };
}

export const usePortfolioImport = () => {
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const parseCvFile = async (file: File): Promise<ParseResult | null> => {
    setIsParsing(true);
    setParseError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await apiClient.post<any>('/cv-parser/parse-file', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const sectionDrafts = response.data?.data || [];
      const sections: Section[] = [];
      let personalInfo: any = {};

      sectionDrafts.forEach((draft: any, index: number) => {
        if (draft.type === 'CUSTOM' && draft.title === 'Personal Information') {
          personalInfo = draft.content || {};
        } else {
          sections.push({
            id: `sec-imported-${Date.now()}-${index}`,
            type: draft.type as SectionType,
            title: draft.title,
            content: draft.content || {},
            orderIndex: draft.suggestedOrder ?? index,
            visible: true,
          });
        }
      });

      notify.success('Trích xuất CV thành công bằng AI!');
      return { sections, personalInfo };
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Không thể đọc tệp CV. Vui lòng thử lại.';
      setParseError(msg);
      notify.error(msg);
      return null;
    } finally {
      setIsParsing(false);
    }
  };

  return { parseCvFile, isParsing, parseError };
};
```

- [ ] **Step 2: Tạo component `ImportCvDropzone.tsx`**

Tạo `vitaezy-frontend/src/features/portfolio/components/ImportCvDropzone.tsx` hỗ trợ drag & drop, hiển thị hiệu ứng AI scanning, và các hướng dẫn rõ ràng.

- [ ] **Step 3: Kiểm tra hiển thị và build TS**

Chạy: `npm run build`
Kỳ vọng: Không có lỗi TypeScript.

- [ ] **Step 4: Commit Task 4**

```bash
git add vitaezy-frontend/src/features/portfolio/hooks/usePortfolioImport.ts \
        vitaezy-frontend/src/features/portfolio/components/ImportCvDropzone.tsx
git commit -m "feat(portfolio): add CV import hook and dropzone component"
```

---

### Task 5: Nâng cấp `CreatePortfolioModal.tsx` & `TemplateGalleryPage.tsx`

**Files:**
- Modify: `vitaezy-frontend/src/features/portfolio/components/CreatePortfolioModal.tsx`
- Modify: `vitaezy-frontend/src/pages/TemplateGalleryPage.tsx`

**Interfaces:**
- Consumes: `usePortfolioImport`, `useGuestPortfolioStore`, `useAuth`
- Produces: Cho phép người dùng và khách tạo portfolio theo 3 chế độ (Chọn CV, Tải file CV, Tự chỉnh Components).

- [ ] **Step 1: Cập nhật Step 1 trong `CreatePortfolioModal.tsx`**

Bổ sung 3 tab lựa chọn trực quan:
- Tab 1: **"Chọn CV có sẵn"** (dành cho User có CV).
- Tab 2: **"Tải lên tệp CV"** (kéo thả PDF/Word, tích hợp `ImportCvDropzone`).
- Tab 3: **"Tự chỉnh từ Components"** (Bỏ qua CV, sang thẳng bước chọn Template).
Nếu chọn Tab 3 hoặc Tab 2, `selectedCvId` sẽ là rỗng (`""`), khi submit sẽ gửi `cvId: undefined` và `themeConfig` kèm theo.

- [ ] **Step 2: Cập nhật `TemplateGalleryPage.tsx` cho Khách vãng lai**

Sửa hành động khi bấm nút "Dùng mẫu này":
Nếu `!isAuthenticated`:
- Khởi tạo `useGuestPortfolioStore.getState().initFromTemplate(template)`.
- Điều hướng ngay sang `/portfolios/studio` để khách chỉnh sửa trực tiếp, không chuyển hướng về `/login`.

- [ ] **Step 3: Kiểm tra giao diện trên trình duyệt**

Mở `http://localhost:5173/templates` ở tab ẩn danh (chưa đăng nhập), bấm "Dùng mẫu này" và xác nhận hệ thống cho phép vào studio chỉnh sửa.

- [ ] **Step 4: Commit Task 5**

```bash
git add vitaezy-frontend/src/features/portfolio/components/CreatePortfolioModal.tsx \
        vitaezy-frontend/src/pages/TemplateGalleryPage.tsx
git commit -m "feat(portfolio): enable 3 creation paths in modal and guest access in template gallery"
```

---

### Task 6: Mở Route Studio & Cơ chế Tự động Di chuyển Dữ liệu sau Đăng nhập

**Files:**
- Modify: `vitaezy-frontend/src/router/index.tsx`
- Modify: `vitaezy-frontend/src/pages/PortfolioEditorPage.tsx`
- Modify: `vitaezy-frontend/src/pages/CallbackPage.tsx`
- Create: `vitaezy-frontend/src/features/portfolio/components/GuestStudioBanner.tsx`

**Interfaces:**
- Consumes: `useGuestPortfolioStore`, `sessionStorage` cờ `vitaezy_migrate_guest_portfolio`
- Produces: Route `/portfolios/studio` công khai, tự động chuyển bản nháp lên server sau khi đăng nhập.

- [ ] **Step 1: Mở route `/portfolios/studio` trong `router/index.tsx`**

Thêm route con ngoài `ProtectedRoute`:
```tsx
{
  path: 'portfolios/studio',
  element: withSuspense(PortfolioEditorPage),
},
```

- [ ] **Step 2: Tạo `GuestStudioBanner.tsx`**

Hiển thị thanh banner cố định trên top của studio khi ở chế độ Khách vãng lai với nút: "Xuất bản & Nhận link công khai". Khi bấm nút này:
- `sessionStorage.setItem('vitaezy_migrate_guest_portfolio', 'true')`
- Điều hướng sang `/login` để khách đăng nhập/đăng ký.

- [ ] **Step 3: Hỗ trợ 2 chế độ trong `PortfolioEditorPage.tsx`**

Nhận diện:
```tsx
const isGuestMode = !portfolioId || window.location.pathname.includes('/studio');
```
Nếu `isGuestMode`:
- Lấy `themeConfig`, `template`, `slug` từ `useGuestPortfolioStore`.
- Lưu thay đổi trực tiếp vào `useGuestPortfolioStore`.
- Hiển thị `GuestStudioBanner`.

- [ ] **Step 4: Triển khai Auto-migration tại `CallbackPage.tsx`**

Sau khi người dùng đăng nhập thành công (nhận JWT):
```tsx
const shouldMigratePortfolio = sessionStorage.getItem('vitaezy_migrate_guest_portfolio') === 'true';
sessionStorage.removeItem('vitaezy_migrate_guest_portfolio');

if (shouldMigratePortfolio) {
  const guestDraft = localStorage.getItem('vitaezy_guest_portfolio_draft');
  if (guestDraft) {
    try {
      const parsed = JSON.parse(guestDraft)?.state;
      if (parsed) {
        const res = await apiClient.post('/portfolios', {
          templateId: parsed.templateId || undefined,
          slug: parsed.slug || undefined,
          themeConfig: parsed.themeConfig || {},
          isPublic: parsed.isPublic ?? true,
        });
        localStorage.removeItem('vitaezy_guest_portfolio_draft');
        notify.success('Đã lưu Portfolio của bạn vào tài khoản thành công!');
        navigate(`/portfolios/${res.data.data.id}/edit`);
        return;
      }
    } catch (e) {
      console.error('Lỗi di chuyển portfolio khách:', e);
    }
  }
}
```

- [ ] **Step 5: Kiểm tra toàn bộ luồng trên trình duyệt**

Khách chỉnh sửa trên `/portfolios/studio` -> Bấm Lưu -> Đăng nhập bằng tài khoản -> Xác nhận được điều hướng về `/portfolios/{id}/edit` với đầy đủ nội dung components đã nhập.

- [ ] **Step 6: Commit Task 6**

```bash
git add vitaezy-frontend/src/router/index.tsx \
        vitaezy-frontend/src/pages/PortfolioEditorPage.tsx \
        vitaezy-frontend/src/pages/CallbackPage.tsx \
        vitaezy-frontend/src/features/portfolio/components/GuestStudioBanner.tsx
git commit -m "feat(portfolio): add guest studio route and auto-migration on login"
```

---

### Task 7: Kiểm thử Tổng thể & Hoàn thiện (Verification & Polishing)

**Files:**
- Modify (nếu cần tinh chỉnh): Các file giao diện và dịch thuật `vi.json` / `en.json`.

- [ ] **Step 1: Chạy kiểm thử Backend**

```bash
cd vitaezy-backend
./gradlew test
```
Kỳ vọng: 100% tests pass.

- [ ] **Step 2: Chạy kiểm thử và build Frontend**

```bash
cd vitaezy-frontend
npm run build
```
Kỳ vọng: Build thành công không có lỗi type hoặc lint.

- [ ] **Step 3: Kiểm tra hiển thị trang công khai `/p/{slug}`**

Tạo một Portfolio độc lập (không có CV) -> Publish -> Truy cập `http://localhost:5173/p/{slug}` -> Xác nhận trang hiển thị đầy đủ các components, không bị trắng trang hay lỗi console.

- [ ] **Step 4: Commit hoàn tất nhánh**

```bash
git add .
git commit -m "chore(portfolio): complete flexible portfolio creation and guest mode"
```
