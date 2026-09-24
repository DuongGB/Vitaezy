# Kế hoạch Triển khai: Thiết kế lại Portfolio Templates thành Web Portfolio Hiện đại

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển đổi toàn diện hệ thống hiển thị Portfolio từ định dạng tài liệu CV A4 thu hẹp sang Web Portfolio ứng dụng hiện đại, trải dài toàn màn hình (full-bleed) với 6 phong cách độc bản (Developer Dark, Minimalist Pro, Creative Canvas, Executive Brief, Portfolio Showcase, Corporate Classic).

**Architecture:** Xây dựng bộ thư viện web components chuyên biệt (`src/features/portfolio/components/web/`), bao gồm `PortfolioNavbar`, `PortfolioHero`, `PortfolioProjects`, `PortfolioExperience`, `PortfolioSkills`, `PortfolioEducation`, `PortfolioFooter`. Nâng cấp `TemplateRenderer.tsx` làm Orchestrator điều phối theo 6 Archetype, loại bỏ container A4 cứng và tối ưu hiển thị mượt mà trên cả trình duyệt thực tế lẫn Studio Workbench Editor.

**Tech Stack:** React 18, TypeScript, TailwindCSS v4, Lucide React icons, TanStack Query.

**Spec:** [`docs/superpowers/specs/2026-09-24-portfolio-web-templates-redesign.md`](file:///e:/Vitaezy/docs/superpowers/specs/2026-09-24-portfolio-web-templates-redesign.md)

## Global Constraints

- **Toàn màn hình (Full-bleed):** Không bọc trang web trong container `max-w-5xl my-8 border shadow-xl` ở cấp độ root.
- **Tiêu chuẩn thiết kế:** Tuân thủ triệt để `design-taste-frontend` (`DESIGN_VARIANCE: 8`, `MOTION_INTENSITY: 5`, `VISUAL_DENSITY: 4`).
- **Typography & Color:** Không dùng màu tím AI (AI-purple gradient slop). Palette màu chuẩn mực theo từng Archetype.
- **Responsive:** Mọi bố cục đa cột phải tự động co về 1 cột trên màn hình di động (`< 768px`).
- **Không vỡ Workbench Editor:** Tương thích với `PortfolioLivePreview.tsx` (Desktop, Tablet 768px, Mobile 390px).

## Review Focus

1. **CV thiếu trường dữ liệu Projects:** Tự động fallback lấy các thành tựu then chốt trong Experience để hiển thị thành thẻ dự án, không làm trống trang.
2. **Avatar trống hoặc chuỗi rỗng:** Tự động hiển thị Monogram đại diện với chữ cái đầu kèm hiệu ứng màu của archetype.
3. **Anchor Navigation:** Nhấp chuột vào các liên kết trên Navbar (`#about`, `#projects`, `#experience`, `#skills`, `#contact`) phải cuộn mượt (smooth scroll) đến đúng ID tương ứng.
4. **Không bị lỗi double-border trong Editor:** Khi xem trong `PortfolioLivePreview`, không xuất hiện viền đôi hoặc khoảng trống thừa kỳ dị.
5. **Nút Copy Email ở Footer:** Hoạt động chính xác trên trình duyệt và hiển thị phản hồi trực quan "Đã sao chép!".

---

### Task 1: Xây dựng Component `PortfolioNavbar` (Thanh điều hướng nổi cố định)

**Files:**
- Create: `src/features/portfolio/components/web/PortfolioNavbar.tsx`
- Test: `src/features/portfolio/components/web/__tests__/PortfolioNavbar.test.tsx`

**Interfaces:**
- Consumes: `candidateName: string`, `candidatePosition: string`, `userAvatar?: string | null`, `primaryColor: string`, `isDarkMode: boolean`, `hasProjects: boolean`, `hasExperience: boolean`, `hasSkills: boolean`, `hasEducation: boolean`
- Produces: `<PortfolioNavbar ... />` component với smooth anchor jumping và mobile hamburger drawer.

- [ ] **Step 1: Viết test cho `PortfolioNavbar`**

```tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { PortfolioNavbar } from '../PortfolioNavbar';

describe('PortfolioNavbar', () => {
  it('renders candidate brand name and anchor links', () => {
    render(
      <PortfolioNavbar
        candidateName="Nguyen Van A"
        candidatePosition="Senior Full-Stack Engineer"
        primaryColor="#38BDF8"
        isDarkMode={true}
        hasProjects={true}
        hasExperience={true}
        hasSkills={true}
        hasEducation={true}
      />
    );
    expect(screen.getByText('Nguyen Van A')).toBeInTheDocument();
    expect(screen.getByText(/Dự án|Projects/i)).toBeInTheDocument();
    expect(screen.getByText(/Kinh nghiệm|Experience/i)).toBeInTheDocument();
  });

  it('toggles mobile menu when clicking hamburger', () => {
    render(
      <PortfolioNavbar
        candidateName="Nguyen Van A"
        candidatePosition="Tech Lead"
        primaryColor="#38BDF8"
        isDarkMode={true}
      />
    );
    const menuButton = screen.getByLabelText(/toggle menu/i);
    fireEvent.click(menuButton);
    expect(screen.getByTestId('mobile-drawer')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Chạy test để xác nhận test thất bại**

Run: `npm run test -- PortfolioNavbar.test.tsx`
Expected: FAIL (File hoặc component chưa tồn tại).

- [ ] **Step 3: Cài đặt component `PortfolioNavbar.tsx`**

Tạo `src/features/portfolio/components/web/PortfolioNavbar.tsx` với:
- Header cố định `sticky top-0 z-50 backdrop-blur-md` với nền thích ứng dark/light.
- Logo/Monogram và tên ứng viên.
- Danh sách link: `#about`, `#projects`, `#experience`, `#skills`, `#education`, `#contact`.
- Nút CTA kép: "Liên hệ" và "Tải CV / Download CV".
- Mobile Drawer toggle mượt mà.

- [ ] **Step 4: Chạy test xác nhận pass**

Run: `npm run test -- PortfolioNavbar.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit code Task 1**

```bash
git add src/features/portfolio/components/web/PortfolioNavbar.tsx src/features/portfolio/components/web/__tests__/PortfolioNavbar.test.tsx
git commit -m "feat(portfolio): create sticky responsive PortfolioNavbar component"
```

---

### Task 2: Xây dựng Component `PortfolioHero` (Hero Banner đa biến thể)

**Files:**
- Create: `src/features/portfolio/components/web/PortfolioHero.tsx`
- Test: `src/features/portfolio/components/web/__tests__/PortfolioHero.test.tsx`

**Interfaces:**
- Consumes: `archetype: string`, `candidateName: string`, `candidatePosition: string`, `candidateBio?: string`, `userAvatar?: string | null`, `primaryColor: string`, `secondaryColor: string`, `isDarkMode: boolean`
- Produces: `<PortfolioHero ... />` hỗ trợ các biến thể Terminal Console, Editorial Minimalist, Bento Profile và Executive Metrics.

- [ ] **Step 1: Viết test cho `PortfolioHero`**

```tsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { PortfolioHero } from '../PortfolioHero';

describe('PortfolioHero', () => {
  it('renders developer terminal view when archetype is developer-dark', () => {
    render(
      <PortfolioHero
        archetype="developer-dark"
        candidateName="John Doe"
        candidatePosition="Lead Architect"
        primaryColor="#38BDF8"
        secondaryColor="#818CF8"
        isDarkMode={true}
      />
    );
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText(/whoami/i)).toBeInTheDocument();
    expect(screen.getByText(/STATUS: Open for Engineering Roles|Available/i)).toBeInTheDocument();
  });

  it('renders executive metrics when archetype is executive-brief', () => {
    render(
      <PortfolioHero
        archetype="executive-brief"
        candidateName="Alex Smith"
        candidatePosition="VP of Engineering"
        primaryColor="#1D4ED8"
        secondaryColor="#B45309"
        isDarkMode={false}
      />
    );
    expect(screen.getByText('Alex Smith')).toBeInTheDocument();
    expect(screen.getByText(/VP of Engineering/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Chạy test xác nhận test thất bại**

Run: `npm run test -- PortfolioHero.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Cài đặt component `PortfolioHero.tsx`**

Cài đặt 6 nhánh bố cục:
1. `developer-dark`: Terminal Header bar, Status pill `🟢 Available for Tech Lead Roles`, Console mini.
2. `minimalist-pro`: Asymmetric editorial typography, high-contrast, primary tactile button.
3. `creative-canvas`: Bento avatar card, design philosophy quote, achievements counter.
4. `executive-brief`: Executive portrait, leadership quote, impact numbers strip.
5. `portfolio-showcase`: Direct attention to work, compact elevator pitch.
6. `corporate-classic`: Prestigious corporate banner with professional highlights.

- [ ] **Step 4: Chạy test xác nhận pass**

Run: `npm run test -- PortfolioHero.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit code Task 2**

```bash
git add src/features/portfolio/components/web/PortfolioHero.tsx src/features/portfolio/components/web/__tests__/PortfolioHero.test.tsx
git commit -m "feat(portfolio): implement multi-archetype PortfolioHero component"
```

---

### Task 3: Xây dựng Component `PortfolioProjects` (Thẻ dự án tương tác)

**Files:**
- Create: `src/features/portfolio/components/web/PortfolioProjects.tsx`
- Test: `src/features/portfolio/components/web/__tests__/PortfolioProjects.test.tsx`

**Interfaces:**
- Consumes: `section?: Section`, `experienceFallbackItems?: any[]`, `archetype: string`, `primaryColor: string`, `isDarkMode: boolean`
- Produces: `<PortfolioProjects ... />` render danh sách thẻ dự án dạng Bento Grid hoặc Developer Cards với Tech Stack Badges, Live Demo và GitHub links.

- [ ] **Step 1: Viết test cho `PortfolioProjects`**

```tsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { PortfolioProjects } from '../PortfolioProjects';

describe('PortfolioProjects', () => {
  const mockSection = {
    id: 'sec-projects',
    type: 'PROJECT',
    title: 'Featured Projects',
    visible: true,
    orderIndex: 1,
    content: {
      items: [
        {
          id: 'p1',
          name: 'High-Concurrency E-Commerce Platform',
          role: 'Lead Architect',
          description: 'Designed microservices architecture handling 50k RPS.',
          technologies: ['Spring Boot', 'Kafka', 'PostgreSQL', 'Docker'],
          demoUrl: 'https://ecommerce.demo',
          githubUrl: 'https://github.com/org/ecommerce',
        },
      ],
    },
  };

  it('renders project card with tech stack badges and external links', () => {
    render(
      <PortfolioProjects
        section={mockSection as any}
        archetype="developer-dark"
        primaryColor="#38BDF8"
        isDarkMode={true}
      />
    );
    expect(screen.getByText('High-Concurrency E-Commerce Platform')).toBeInTheDocument();
    expect(screen.getByText('Spring Boot')).toBeInTheDocument();
    expect(screen.getByText('Kafka')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /demo/i })).toHaveAttribute('href', 'https://ecommerce.demo');
  });
});
```

- [ ] **Step 2: Chạy test xác nhận fail**

Run: `npm run test -- PortfolioProjects.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Cài đặt component `PortfolioProjects.tsx`**

Cài đặt logic bóc tách thẻ dự án:
- Tự động nhận diện mảng `technologies` hoặc bóc tách từ chuỗi công nghệ.
- Render thẻ dự án hiện đại với hiệu ứng hover trượt nhẹ nhàng (`hover:-translate-y-1 hover:shadow-xl transition-all`).
- Cung cấp nút `Live Demo ↗` và `Source Code / GitHub ↗`.
- Hỗ trợ grid 2 cột responsive (chuyển 1 cột trên mobile).

- [ ] **Step 4: Chạy test xác nhận pass**

Run: `npm run test -- PortfolioProjects.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit code Task 3**

```bash
git add src/features/portfolio/components/web/PortfolioProjects.tsx src/features/portfolio/components/web/__tests__/PortfolioProjects.test.tsx
git commit -m "feat(portfolio): create interactive PortfolioProjects showcase cards"
```

---

### Task 4: Xây dựng Component `PortfolioExperience` & `PortfolioSkills`

**Files:**
- Create: `src/features/portfolio/components/web/PortfolioExperience.tsx`
- Create: `src/features/portfolio/components/web/PortfolioSkills.tsx`
- Create: `src/features/portfolio/components/web/PortfolioEducation.tsx`
- Test: `src/features/portfolio/components/web/__tests__/PortfolioContent.test.tsx`

**Interfaces:**
- Consumes: Các `Section` tương ứng (`EXPERIENCE`, `SKILL`, `EDUCATION`), `archetype`, `themeConfig`.
- Produces: Giao diện dòng thời gian tương tác (Git Tree timeline cho Developer Dark, Minimalist 2-column list cho Minimalist Pro) và ma trận kỹ năng dạng Bento chip matrix.

- [ ] **Step 1: Viết test cho Experience & Skills**

```tsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { PortfolioExperience } from '../PortfolioExperience';
import { PortfolioSkills } from '../PortfolioSkills';

describe('Portfolio Content Sections', () => {
  it('renders experience items as timeline', () => {
    const mockExp = {
      id: 'sec-exp',
      type: 'EXPERIENCE',
      title: 'Work Experience',
      visible: true,
      orderIndex: 2,
      content: {
        items: [
          {
            id: 'e1',
            company: 'Tech Corp',
            position: 'Senior Engineer',
            startDate: '2021',
            endDate: 'Present',
            description: 'Built scalable backend systems.',
          },
        ],
      },
    };
    render(<PortfolioExperience section={mockExp as any} archetype="developer-dark" primaryColor="#38BDF8" isDarkMode={true} />);
    expect(screen.getByText('Senior Engineer')).toBeInTheDocument();
    expect(screen.getByText('Tech Corp')).toBeInTheDocument();
  });

  it('renders categorized skills matrix', () => {
    const mockSkills = {
      id: 'sec-skills',
      type: 'SKILL',
      title: 'Technical Skills',
      visible: true,
      orderIndex: 3,
      content: {
        items: [
          { name: 'TypeScript', category: 'Frontend' },
          { name: 'Spring Boot', category: 'Backend' },
        ],
      },
    };
    render(<PortfolioSkills section={mockSkills as any} archetype="developer-dark" primaryColor="#38BDF8" isDarkMode={true} />);
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
    expect(screen.getByText('Spring Boot')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Chạy test xác nhận fail**

Run: `npm run test -- PortfolioContent.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Cài đặt `PortfolioExperience.tsx`, `PortfolioSkills.tsx`, `PortfolioEducation.tsx`**

- `PortfolioExperience.tsx`: Timeline thanh lịch với các nút mốc thời gian, tên vị trí, công ty và mô tả thành tích.
- `PortfolioSkills.tsx`: Gom nhóm các kỹ năng thông minh thành các danh mục (Frontend, Backend, Database, Cloud/DevOps, Other) hiển thị dạng ma trận bento hoặc chip pills cao cấp.
- `PortfolioEducation.tsx`: Bằng cấp, chứng chỉ, giải thưởng chuyên môn.

- [ ] **Step 4: Chạy test xác nhận pass**

Run: `npm run test -- PortfolioContent.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit code Task 4**

```bash
git add src/features/portfolio/components/web/PortfolioExperience.tsx src/features/portfolio/components/web/PortfolioSkills.tsx src/features/portfolio/components/web/PortfolioEducation.tsx src/features/portfolio/components/web/__tests__/PortfolioContent.test.tsx
git commit -m "feat(portfolio): implement rich Experience, Skills, and Education sections"
```

---

### Task 5: Xây dựng Component `PortfolioFooter` (Chân trang liên hệ & chia sẻ)

**Files:**
- Create: `src/features/portfolio/components/web/PortfolioFooter.tsx`
- Test: `src/features/portfolio/components/web/__tests__/PortfolioFooter.test.tsx`

**Interfaces:**
- Consumes: `candidateName: string`, `candidateEmail?: string`, `socialLinks?: { github?: string; linkedin?: string; website?: string }`, `primaryColor: string`, `isDarkMode: boolean`
- Produces: `<PortfolioFooter ... />` với CTA "Let's connect / Bắt đầu hợp tác", nút sao chép email 1-click và back-to-top.

- [ ] **Step 1: Viết test cho `PortfolioFooter`**

```tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { PortfolioFooter } from '../PortfolioFooter';

describe('PortfolioFooter', () => {
  it('renders call to action and copies email on click', () => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockImplementation(() => Promise.resolve()),
      },
    });

    render(
      <PortfolioFooter
        candidateName="Nguyen Van A"
        candidateEmail="contact@example.com"
        primaryColor="#38BDF8"
        isDarkMode={true}
      />
    );
    expect(screen.getByText(/contact@example.com/i)).toBeInTheDocument();
    const copyButton = screen.getByRole('button', { name: /copy email|sao chép/i });
    fireEvent.click(copyButton);
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('contact@example.com');
  });
});
```

- [ ] **Step 2: Chạy test xác nhận fail**

Run: `npm run test -- PortfolioFooter.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Cài đặt `PortfolioFooter.tsx`**

- Form/Banner "Let's connect / Sẵn sàng cho những thử thách công nghệ mới".
- Nút copy email 1-click với trạng thái "Đã chép vào clipboard!".
- Social icons (GitHub, LinkedIn, Website, Twitter).
- Nút "Về đầu trang" cuộn mượt và dòng bản quyền Vitaezy.

- [ ] **Step 4: Chạy test xác nhận pass**

Run: `npm run test -- PortfolioFooter.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit code Task 5**

```bash
git add src/features/portfolio/components/web/PortfolioFooter.tsx src/features/portfolio/components/web/__tests__/PortfolioFooter.test.tsx
git commit -m "feat(portfolio): create interactive PortfolioFooter with one-click email copy"
```

---

### Task 6: Tích hợp Toàn diện `TemplateRenderer.tsx` (Orchestrator nâng cấp)

**Files:**
- Modify: `src/features/portfolio/components/TemplateRenderer.tsx`
- Modify: `src/features/portfolio/components/PortfolioLivePreview.tsx` (tinh chỉnh padding và scale để không bị viền kép)
- Test: `src/features/portfolio/components/__tests__/TemplateRenderer.test.tsx`

**Interfaces:**
- Consumes: Toàn bộ các web component mới tại `src/features/portfolio/components/web/*`
- Produces: Trải nghiệm Web Portfolio liền mạch hoàn chỉnh cho cả 6 Archetype.

- [ ] **Step 1: Viết test cho `TemplateRenderer` mới**

```tsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { TemplateRenderer } from '../TemplateRenderer';

describe('TemplateRenderer Full-Bleed Web Mode', () => {
  const mockTemplate = {
    id: 't1',
    name: 'Developer Dark',
    category: 'TECH',
    layoutConfig: { darkMode: true, headerStyle: 'full-width' },
  };

  const mockSections = [
    {
      id: 's1',
      type: 'PROJECT',
      title: 'Projects',
      visible: true,
      orderIndex: 1,
      content: { items: [{ name: 'Project Alpha', description: 'Sample' }] },
    },
  ];

  it('renders web portfolio navbar, hero, projects, and footer without A4 wrapper', () => {
    const { container } = render(
      <TemplateRenderer
        sections={mockSections as any}
        template={mockTemplate as any}
        themeConfig={{}}
        userName="Nguyen Van A"
        targetPosition="Tech Lead"
      />
    );
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.getByText('Nguyen Van A')).toBeInTheDocument();
    expect(screen.getByText('Project Alpha')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument(); // footer
  });
});
```

- [ ] **Step 2: Chạy test xác nhận**

Run: `npm run test -- TemplateRenderer.test.tsx`

- [ ] **Step 3: Cập nhật `TemplateRenderer.tsx`**

- Loại bỏ container cứng `max-w-5xl mx-auto my-4 sm:my-8 border shadow-xl`.
- Sử dụng cấu trúc trang web tuần tự:
  1. `<PortfolioNavbar />`
  2. `<PortfolioHero id="about" />`
  3. `<PortfolioProjects id="projects" />`
  4. `<PortfolioExperience id="experience" />`
  5. `<PortfolioSkills id="skills" />`
  6. `<PortfolioEducation id="education" />`
  7. Các section bổ sung khác nếu có
  8. `<PortfolioFooter id="contact" />`
- Xử lý mượt mà 6 Archetype (`Developer Dark`, `Minimalist Pro`, `Creative Canvas`, `Executive Brief`, `Portfolio Showcase`, `Corporate Classic`).

- [ ] **Step 4: Chạy toàn bộ test suite frontend**

Run: `npm run test`
Expected: ALL PASS.

- [ ] **Step 5: Commit code Task 6**

```bash
git add src/features/portfolio/components/TemplateRenderer.tsx src/features/portfolio/components/PortfolioLivePreview.tsx src/features/portfolio/components/__tests__/TemplateRenderer.test.tsx
git commit -m "feat(portfolio): integrate full-bleed web portfolio orchestrator in TemplateRenderer"
```

---

### Task 7: Xác minh Trực quan trên Trình duyệt & Hoàn tất (Visual Verification)

**Files:**
- Kiểm tra URL: `http://localhost:5173/p/senior-full-stack-engineer-technical-lead`
- Kiểm tra Studio Editor: `http://localhost:5173/portfolios`

- [ ] **Step 1: Khởi động dev server frontend nếu chưa chạy**

Run: `npm run dev`

- [ ] **Step 2: Dùng Playwright / Browser Subagent để kiểm tra giao diện thực tế**

- Điều hướng tới `http://localhost:5173/p/senior-full-stack-engineer-technical-lead`.
- Chụp ảnh màn hình kiểm tra:
  - Navbar dính trên cùng mượt mà.
  - Hero không còn bị bao trong hộp A4 mà trải dài chuẩn web.
  - Các thẻ dự án và kỹ năng hiển thị tương tác.
  - Footer và liên kết hoạt động tốt.
- Chuyển thử qua các template khác và kiểm tra lại.

- [ ] **Step 3: Kiểm tra Responsive trên Tablet (768px) và Mobile (390px)**

- Đảm bảo thanh điều hướng chuyển thành hamburger, các cột co giãn 1 cột mượt mà, không có hiện tượng tràn chiều ngang (horizontal scroll bug).

- [ ] **Step 4: Commit hoàn tất nhánh phát triển**

```bash
git commit -am "chore(portfolio): complete visual verification of modern web portfolio templates"
```
