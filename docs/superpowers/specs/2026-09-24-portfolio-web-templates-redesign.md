# Đặc tả Thiết kế: Chuyển đổi Kiến trúc Portfolio Templates sang Web Portfolio Hiện đại

- **Mã tài liệu:** `SPEC-PORTFOLIO-WEB-REDESIGN-01`
- **Ngày lập:** 2026-09-24
- **Trạng thái:** Chờ phê duyệt (Draft for Review)
- **Tác giả:** Antigravity AI (Pair Programming with User)
- **Liên quan:** `TemplateRenderer.tsx`, `SectionRenderer.tsx`, `PublicPortfolioPage.tsx`, `PortfolioLivePreview.tsx`

---

## 1. Bối cảnh & Vấn đề cần giải quyết (Context & Problem Statement)

### 1.1 Hiện trạng
Khi người dùng truy cập trang Portfolio công khai (ví dụ: `http://localhost:5173/p/senior-full-stack-engineer-technical-lead`) hoặc chuyển đổi các template có sẵn (Minimalist Pro, Developer Dark, Creative Canvas, Executive Brief, Portfolio Showcase, Corporate Classic):
- Toàn bộ nội dung portfolio bị giam hãm bên trong một thẻ card cố định `max-w-5xl mx-auto my-4 sm:my-8 border shadow-xl` nằm trơ trọi giữa trang web.
- Dữ liệu dự án (`PROJECT`), kinh nghiệm (`EXPERIENCE`), kỹ năng (`SKILL`) chỉ được render dưới dạng văn bản và danh sách gạch đầu dòng (bullet points) đơn điệu giống hệt một bản in CV giấy A4.
- Thiếu hoàn toàn các yếu tố cấu thành một Personal Web Portfolio đích thực:
  - Không có thanh điều hướng nổi (Sticky/Floating Navbar) có logo và các nút nhảy nhanh (jump links) `#projects`, `#experience`, `#skills`, `#contact`.
  - Không có Hero Section chuẩn web với lời chào, elevator pitch, status badge, call to action ("Tải CV", "Liên hệ hợp tác").
  - Dự án không có dạng thẻ sản phẩm (Project Showcase Card) với nhãn công nghệ (tech stack badges), nút xem live demo hoặc github.
  - Không có chân trang (Footer) phục vụ chuyển đổi và chia sẻ mạng xã hội.

### 1.2 Mục tiêu đạt được (Goals & Success Criteria)
- **Biến đổi thành Full-Bleed Web Application:** Mọi template portfolio khi view trên trình duyệt phải hiển thị như một website cá nhân hoàn chỉnh, trải dài toàn màn hình (full-bleed), giao diện thoáng đãng, phân chia section rõ ràng theo quy chuẩn thiết kế hiện đại (`design-taste-frontend`).
- **6 Archetype Độc bản:** Mỗi template đại diện cho một phong cách thiết kế riêng biệt (Developer Terminal, Editorial Minimalist, Bento Creative Studio, Executive Director, Project Showcase, Corporate Classic).
- **Tương thích hoàn toàn với Editor:** Đảm bảo khi xem trước trong Studio Workbench (`PortfolioLivePreview`) ở các chế độ Desktop, Tablet (768px), Mobile (390px), website co giãn mượt mà không bị lỗi viền kép (double border) hay vỡ bố cục.

---

## 2. Kiến trúc Tổng thể & Phân rã Component (Architecture & Decomposition)

### 2.1 Sơ đồ phân tầng luồng hiển thị
```
[PublicPortfolioPage / PortfolioLivePreview]
                     │
            [PortfolioWebLayout]
                     ├── [PortfolioNavbar] (Sticky Frosted Nav: Brand, Anchor Links, CTAs)
                     │
                     ├── [Archetype View Container]
                     │     ├── [PortfolioHero] (Full Viewport, Title, Pitch, Status, Stats)
                     │     ├── [PortfolioProjects] (Interactive Project Cards, Tech Stack, Links)
                     │     ├── [PortfolioExperience] (Interactive Timeline / Git-Tree / Cards)
                     │     ├── [PortfolioSkills] (Bento Matrix / Grouped Categorized Pills)
                     │     ├── [PortfolioEducation] (Degrees, Certifications & Honors)
                     │     └── [CustomSections] (Other CV Sections)
                     │
                     └── [PortfolioFooter] (Get in Touch, Copy Email, Socials, Copyright)
```

### 2.2 Cấu trúc thư mục mới
Tạo mới thư mục con `src/features/portfolio/components/web/` để đóng gói các web component chuyên trách:
```
src/features/portfolio/components/
├── web/
│   ├── PortfolioNavbar.tsx       # Thanh điều hướng dính mờ với anchor links & mobile drawer
│   ├── PortfolioHero.tsx         # Hero banner hỗ trợ 6 biến thể archetype
│   ├── PortfolioProjects.tsx     # Thẻ dự án tương tác chuẩn web portfolio
│   ├── PortfolioExperience.tsx   # Dòng thời gian kinh nghiệm (Timeline / Git-commit nodes)
│   ├── PortfolioSkills.tsx       # Lưới ma trận kỹ năng phân nhóm (Frontend, Backend, DevOps...)
│   ├── PortfolioEducation.tsx    # Học vấn và chứng chỉ học thuật
│   └── PortfolioFooter.tsx       # Footer liên hệ, sao chép email 1-click & social links
├── TemplateRenderer.tsx          # Orchestrator trung tâm nạp theme & phân bổ layout
└── SectionRenderer.tsx           # Trình diễn linh hoạt các section tùy chỉnh bổ sung
```

---

## 3. Chi tiết 6 Archetype Web Portfolio Độc bản

### 3.1 Developer Dark (`TECH`)
- **Đối tượng:** Full-Stack Engineers, Tech Leads, DevOps, Cloud Architects.
- **Phong cách:** Terminal Sleek / Vercel Dark (`#080C14` / `#0B0F19`), viền `border-slate-800`, điểm nhấn Neon Cyan (`#38BDF8`) và Emerald (`#10B981`).
- **Typography:** Thân bài `Plus Jakarta Sans`, các thẻ code, tag, commit log dùng `Geist Mono` hoặc `Fira Code`.
- **Hero:** Lời chào lập trình viên, Badge trạng thái `🟢 Available for Tech Lead Roles`, khung Console mini giả lập lệnh (`$ whoami`, `$ cat target_role.txt`).
- **Projects:** Thẻ dự án giao diện Developer Console với commit tags, tech pills, repo stats, link GitHub / Demo.
- **Experience:** Dạng Git Commit Tree (các mốc thời gian là các commit nodes trên nhánh `main`).

### 3.2 Minimalist Pro (`TECH` / `PRODUCT`)
- **Đối tượng:** Software Engineers, Product Engineers theo đuổi phong cách tối giản chuẩn Apple / Linear.
- **Phong cách:** Nền trắng sáng tinh tế hoặc xám nhạt (`#FAFAFC` / `#FFFFFF`), chữ đen tương phản cao (`#09090B`), đường phân cách siêu mỏng (`border-zinc-200/80`), điểm nhấn Electric Blue (`#2563EB`).
- **Typography:** Display headline cỡ lớn (`text-4xl md:text-6xl tracking-tight`), không gian thở rộng rãi (`py-20`).
- **Hero:** Bố cục bất đối xứng thanh lịch (Left-aligned), micro-bio cô đọng, CTA tối giản.
- **Projects:** Thẻ dự án phẳng tinh xảo, hiệu ứng hover trượt êm ái, mũi tên liên kết nghiêng (`↗`).
- **Kỹ năng & Kinh nghiệm:** 2 cột tối giản, ngày tháng font mono căn phải, pill chips nền mờ.

### 3.3 Creative Canvas (`CREATIVE`)
- **Đối tượng:** Designers, Creative Developers, Product Builders.
- **Phong cách:** Apple Bento Grid, thẻ kính mờ đa lớp (`backdrop-blur-md`), viền sáng nhẹ (`border-white/10` trên nền tối hoặc `border-slate-200` trên nền sáng).
- **Hero:** Khối Bento Hero bất đối xứng — Avatar nổi bật viền gradient mềm, thẻ tôn chỉ thiết kế (Philosophy card), thẻ đếm thành tựu nổi bật (Stats counter).
- **Projects:** Lưới Bento Grid 2-3 cột với dự án tiêu biểu (Featured project) chiếm 2 cột kèm mockup trực quan và nhãn danh mục màu sắc.
- **Kỹ năng:** Cụm pill màu tương tác phân loại theo UI/UX, Motion, Core Tech.

### 3.4 Executive Brief (`BUSINESS`)
- **Đối tượng:** Engineering Managers, VPs of Engineering, C-Level, Solution Architects.
- **Phong cách:** Uy quyền, chững chạc theo chuẩn Silicon Valley Executive / HBR. Nền Navy sâu thẳm hoặc Slate cao cấp kết hợp điểm nhấn Royal Indigo (`#1D4ED8`) hoặc Deep Bronze (`#B45309`).
- **Typography:** Tiêu đề Serif sang trọng (`Merriweather` / `Lora`) kết hợp thân bài Sans chuẩn mực.
- **Hero:** Portrait chân dung chuyên nghiệp, tuyên ngôn lãnh đạo (Leadership Statement) và **Dải số liệu tác động kinh doanh (Executive Metrics Bar)** (VD: "12+ Năm Kinh nghiệm", "35+ Kỹ sư dẫn dắt", "300% Tăng trưởng Hệ thống").
- **Projects:** Trình bày theo dạng **Strategic Case Studies** (Bối cảnh -> Thách thức kiến trúc -> Giải pháp -> Tác động ROI).

### 3.5 Portfolio Showcase (`CREATIVE` / `TECH`)
- **Đối tượng:** Lập trình viên & chuyên gia muốn lấy sản phẩm thực chiến làm trung tâm.
- **Phong cách:** Gallery triển lãm hiện đại.
- **Bố cục:** Hero ngắn gọn trong 1 viewport, chuyển mắt tức thì xuống thư viện dự án lớn với bộ lọc nhanh theo danh mục (All / Full-stack / Cloud & DevOps / Open-source).

### 3.6 Corporate Classic (`BUSINESS`)
- **Đối tượng:** Enterprise Architects, Chuyên gia tư vấn giải pháp doanh nghiệp.
- **Phong cách:** Doanh nghiệp chuẩn mực, đáng tin cậy tuyệt đối, thân thiện với nhà tuyển dụng nhân sự cấp cao.
- **Bố cục:** Cấu trúc 2 cột sắc nét, thông tin mạch lạc, phần kinh nghiệm và chứng chỉ được làm nổi bật với độ tương phản cao, tối ưu đọc quét thông tin nhanh.

---

## 4. Đặc tả Kỹ thuật từng Component

### 4.1 `PortfolioNavbar`
- **Vị trí & Hiệu ứng:** `sticky top-0 z-50 w-full backdrop-blur-md transition-all duration-200 border-b`.
- **Nội dung:**
  - Logo/Monogram + Tên ứng viên (click cuộn mượt về `#top`).
  - Anchor links desktop: `Giới thiệu (#about)`, `Dự án (#projects)`, `Kinh nghiệm (#experience)`, `Kỹ năng (#skills)`, `Học vấn (#education)`.
  - Nút CTA bên phải: Nút "Liên hệ" (click cuộn mượt tới `#contact`) và Nút "Tải CV / Download CV" (nếu có bản CV đính kèm).
  - Mobile Menu Hamburger Toggle mở rộng Drawer điều hướng khi ở màn hình `< 768px`.

### 4.2 `PortfolioHero`
- Tự động nhận diện `archetype` để render layout tương ứng:
  - Developer: Status pill `🟢 Open to Tech Lead Roles`, Code Console.
  - Minimalist: Asymmetric Left-aligned Editorial typography.
  - Creative: Bento profile card + Stats cards.
  - Executive: Leadership statement + Business Impact Numbers bar.
- Đảm bảo quy tắc `design-taste-frontend`: Chiều cao hero vừa vặn viewport ban đầu, tiêu đề tối đa 2 dòng, subtext cô đọng, nút CTA thấy ngay.

### 4.3 `PortfolioProjects`
- Nhận diện mục `section.type === 'PROJECT'`.
- Chuyển đổi dữ liệu thô thành thẻ dự án tương tác:
  - Tên dự án, vai trò, thời gian thực hiện.
  - Danh sách công nghệ (Tech Stack Pills) được tự động phân tách từ nội dung hoặc tags.
  - Mô tả cô đọng và các bullet thành tựu chính.
  - Action buttons: Link "Xem Demo ↗" và Link "Mã nguồn GitHub ↗" (nếu có URL trong dữ liệu).
- Fallback: Nếu CV chưa có section dự án riêng, tự động tổng hợp các thành tựu nổi bật từ phần kinh nghiệm làm việc thành thẻ dự án nổi bật.

### 4.4 `PortfolioExperience` & `PortfolioSkills`
- **Kinh nghiệm:** Trình bày dạng dòng thời gian (Timeline) có điểm gióng mốc năm tháng, phân tách rõ vai trò, công ty và nội dung đóng góp.
- **Kỹ năng:** Gom nhóm tự động thành các danh mục trực quan (Frontend, Backend, Databases, Cloud & DevOps, Architecture) thành lưới thẻ Bento hoặc pill chips tương tác.

### 4.5 `PortfolioFooter`
- Lời kêu gọi hành động hợp tác cuối trang: *"Sẵn sàng cho những thử thách công nghệ mới hoặc cơ hội hợp tác chiến lược."*
- Nút sao chép địa chỉ email 1-click (kèm tooltip phản hồi "Đã chép vào clipboard!").
- Biểu tượng mạng xã hội (GitHub, LinkedIn, Website cá nhân).
- Dòng chữ bản quyền & "Được xây dựng trên nền tảng Vitaezy".

---

## 5. Khả năng Tương thích Editor & Responsive Guardrails

1. **Khắc phục lỗi Double-Border trong Editor:**
   - Trong `PortfolioLivePreview.tsx`, khung preview mô phỏng Desktop / Tablet / Mobile đã có sẵn thanh Chrome và border. `TemplateRenderer` sẽ bỏ các margin ngoài cứng nhắc (`my-8`) khi chạy bên trong preview, giúp hiển thị vừa vặn tự nhiên như một trang web thật đang chạy trong cửa sổ trình duyệt.
2. **Quy tắc Responsive:**
   - Desktop (≥ 1024px): Bố cục lưới 2-3 cột, thanh navbar đầy đủ, hero split layout.
   - Tablet (768px - 1023px): Bố cục 2 cột thu gọn, navbar co giãn thông minh.
   - Mobile (< 768px): Tự động gập thành 1 cột dọc (Stacking), navbar chuyển thành hamburger icon, padding co về tiêu chuẩn di động (`px-4 py-8`).

---

## 6. Kế hoạch Kiểm thử & Xác minh (Verification Plan)

1. **Kiểm tra trực quan URL thực tế:**
   - Mở `http://localhost:5173/p/senior-full-stack-engineer-technical-lead` trên trình duyệt.
   - Xác nhận: Không còn viền hộp A4, trang web hiển thị tràn viền (Full-bleed), có Navbar dính trên cùng, cuộn mượt đến các section `#projects`, `#experience`, `#skills`, `#contact`.
2. **Kiểm tra luân chuyển 6 Archetype:**
   - Đổi lần lượt các template (Developer Dark, Minimalist Pro, Creative Canvas, Executive Brief, Portfolio Showcase, Corporate Classic).
   - Xác nhận giao diện hiển thị đúng phong cách độc bản của từng mẫu.
3. **Kiểm tra tương tác:**
   - Click anchor links trên navbar xem trang có cuộn mượt (smooth scroll) đến đúng section không.
   - Thử nút copy email ở Footer.
   - Kiểm tra giao diện trên mobile preview và desktop preview trong Studio Editor (`/portfolios/:id/edit`).
