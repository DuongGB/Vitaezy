# Tài liệu Đặc tả Thiết kế Kỹ thuật (Technical Design Spec)
## Tính năng: Khởi tạo Portfolio Linh hoạt (Khách vãng lai & Người dùng) qua Import CV hoặc Tùy biến Components

- **Mã tài liệu:** SPEC-PORTFOLIO-FLEXIBLE-CREATION
- **Ngày lập:** 2026-09-25
- **Trạng thái:** Approved by User / Ready for Implementation Planning
- **Tác giả:** Senior Solution Architect & Full-stack Engineer (Antigravity)

---

### 1. Tổng quan & Mục tiêu (Overview & Objectives)

#### 1.1. Bối cảnh
Trước đây, hệ thống Vitaezy quản lý Portfolio phụ thuộc chặt chẽ vào CV:
- Bảng `portfolios` quy định `cv_id NOT NULL REFERENCES cvs(id)`.
- Người dùng bắt buộc phải tạo và sở hữu ít nhất một bản CV hoàn chỉnh trong tài khoản trước khi có thể tạo Portfolio.
- Khách vãng lai (Guest) bị chặn đăng nhập ngay khi bấm "Dùng mẫu này" tại Template Gallery (`TemplateGalleryPage`), không thể trải nghiệm trước giao diện Portfolio.
- Không thể khởi tạo Portfolio từ tệp CV có sẵn bên ngoài (PDF/Word DOCX) hay bắt đầu một Portfolio độc lập từ các components mẫu.

#### 1.2. Mục tiêu kỹ thuật
1. **Tách rời Portfolio khỏi CV (Uncouple CV & Portfolio)**: Chuyển trường `cv_id` thành tùy chọn (`nullable = true`). Portfolio có thể lưu trữ nội dung components độc lập hoặc liên kết với một bản CV.
2. **Hỗ trợ Đa phương thức Khởi tạo cho cả Khách vãng lai và Người dùng đã đăng nhập**:
   - **Cách 1: Import CV**: Tải tệp PDF hoặc DOCX lên, sử dụng endpoint AI CV Parser có sẵn (`/api/v1/cv-parser/parse-file`) để bóc tách thông tin cá nhân và các sections, tự động đổ vào Portfolio.
   - **Cách 2: Từ CV có sẵn**: Chọn một bản CV trong tài khoản người dùng (hoặc bản nháp `GuestCvStudio` của khách vãng lai).
   - **Cách 3: Tự thêm & chỉnh từng Components**: Bắt đầu từ Template trắng hoặc các blocks mẫu chuẩn (Hero, About, Projects, Experience, Skills, Education, Contact,...).
3. **Chế độ Khách vãng lai (Guest Studio)**:
   - Cho phép khách trải nghiệm trình biên tập Portfolio Studio đầy đủ không cần đăng nhập.
   - Dữ liệu lưu trữ trong `localStorage` (`vitaezy_guest_portfolio_draft`).
   - Hỗ trợ xem trước trực quan (Live Preview) tương tác cao.
   - Tự động di chuyển (Auto-migration) bản nháp lên cơ sở dữ liệu sau khi khách đăng nhập hoặc đăng ký tài khoản.

---

### 2. Kiến trúc Cơ sở Dữ liệu & Backend (Spring Boot 3, Java 21)

#### 2.1. Database Migration (PostgreSQL)
Tạo tệp migration mới `V8__make_portfolio_cv_id_nullable.sql`:
```sql
-- Cho phép cv_id mang giá trị NULL để hỗ trợ Portfolio độc lập
ALTER TABLE portfolios ALTER COLUMN cv_id DROP NOT NULL;

-- Đổi ràng buộc khoá ngoại: Nếu CV liên kết bị xoá, đặt cv_id về NULL thay vì xoá luôn Portfolio
ALTER TABLE portfolios DROP CONSTRAINT IF EXISTS portfolios_cv_id_fkey;
ALTER TABLE portfolios ADD CONSTRAINT portfolios_cv_id_fkey 
    FOREIGN KEY (cv_id) REFERENCES cvs(id) ON DELETE SET NULL;

-- Đảm bảo index tối ưu cho truy vấn
CREATE INDEX IF NOT EXISTS idx_portfolios_cv_id_nullable ON portfolios(cv_id);
```

#### 2.2. Chiến lược Lưu trữ Dữ liệu Nội dung (Content & Components)
Dữ liệu nội dung của Portfolio độc lập được lưu trữ trong cột `theme_config` (định dạng `JSONB` đã có sẵn trong bảng `portfolios`). Cấu trúc mở rộng của `theme_config`:
```json
{
  "primaryColor": "#2563eb",
  "secondaryColor": "#06b6d4",
  "fontFamily": "'Inter', sans-serif",
  "darkMode": false,
  "sourceType": "SCRATCH | CV_IMPORTED | CV_LINKED",
  "customName": "Nguyễn Văn A",
  "customPosition": "Senior Full-stack Engineer",
  "customBio": "Kỹ sư phần mềm với 5 năm kinh nghiệm...",
  "customAvatarUrl": "https://...",
  "sectionOrder": ["hero", "about", "projects", "experience", "skills", "contact"],
  "sectionVisibility": {
    "projects": true,
    "experience": true
  },
  "customSections": [
    {
      "id": "proj-1710000001",
      "type": "PROJECT",
      "title": "Dự án tiêu biểu",
      "content": {
        "items": [
          {
            "id": "item-1",
            "title": "Vitaezy Platform",
            "role": "Lead Architect",
            "description": "Nền tảng tạo CV & Portfolio",
            "technologies": ["Spring Boot", "React", "PostgreSQL"]
          }
        ]
      }
    }
  ]
}
```

#### 2.3. Cập nhật Backend Codebase
1. **`Portfolio.java`**:
   - Thay đổi: `@JoinColumn(name = "cv_id", nullable = true)`.
2. **`CreatePortfolioRequest.java`**:
   - `cvId`: Xóa `@NotNull(message = "cvId is required")`. Trở thành trường tùy chọn (`UUID cvId`).
   - Bổ sung `themeConfig` (Map<String, Object>), `templateId` (UUID), `slug` (String), `isPublic` (Boolean).
3. **`PortfolioService.java`**:
   - **`createPortfolio(UUID userId, CreatePortfolioRequest request)`**:
     - Nếu `request.cvId() != null`: Xác thực CV tồn tại và thuộc quyền sở hữu của `userId` (như hiện tại).
     - Nếu `request.cvId() == null`: Bỏ qua kiểm tra CV. Gán `portfolio.setCv(null)`.
     - Tạo slug an toàn: Nếu không truyền slug, lấy tên từ `themeConfig.get("customName")`, hoặc tên tài khoản `user.getName()`, hoặc tên template.
   - **`resolveCandidateName(Portfolio portfolio)`**:
     - Ưu tiên 1: `themeConfig.get("customName")`.
     - Ưu tiên 2: `portfolio.getCv() != null ? cv.getPersonalInfo().get("fullName") : null`.
     - Ưu tiên 3: `portfolio.getUser().getName()`.
     - Mặc định: `"Ứng viên Vitaezy"`.
   - **`resolveCandidateAvatar(Portfolio portfolio)`**:
     - Ưu tiên 1: `themeConfig.get("customAvatarUrl")`.
     - Ưu tiên 2: `portfolio.getCv() != null ? cv.getPersonalInfo().get("avatarUrl") : null`.
     - Mặc định: `null`.
   - **`PublicPortfolioDto.java` & `getPublicPortfolio(String slug)`**:
     - Nếu `portfolio.getCv() == null`, trả về trường `cv: null`. Không ném `NullPointerException`.
4. **Endpoint Di chuyển Dữ liệu Khách (`POST /api/v1/portfolios/migrate-guest`)**:
   - Cho phép Client gửi toàn bộ bản nháp `themeConfig`, `templateId`, `slug` sau khi đăng nhập để lưu trực tiếp thành một Portfolio mới cho User.

---

### 3. Kiến trúc Frontend (React 18, TypeScript, TailwindCSS, Zustand)

#### 3.1. Quản lý State cho Khách vãng lai (`useGuestPortfolioStore.ts`)
Tạo Zustand Store với `persist` middleware:
- **Tên Key LocalStorage**: `vitaezy_guest_portfolio_draft`.
- **State**:
  - `templateId: string`
  - `template: Template | null`
  - `themeConfig: ThemeConfig` (chứa `customSections`, `customName`, `customPosition`, `customBio`, `customAvatarUrl`, `sectionOrder`, `sectionVisibility`)
  - `slug: string`
  - `isPublic: boolean`
  - `isDirty: boolean`
- **Actions**:
  - `initFromTemplate(template: Template)`
  - `initFromParsedCv(parsedDrafts: SectionDraft[], personalInfo: any, templateId?: string)`
  - `initFromGuestCv(guestCvState: any, templateId?: string)`
  - `updateThemeConfig(config: Partial<ThemeConfig>)`
  - `addSection(section: Section)`
  - `removeSection(sectionId: string)`
  - `updateSection(sectionId: string, updated: Partial<Section>)`
  - `reorderSections(newOrder: string[])`
  - `resetDraft()`

#### 3.2. Cấu trúc Routing & Studio Cho Khách vãng lai
1. **Cấu hình Router (`src/router/index.tsx`)**:
   - Thêm route công khai:
     ```tsx
     {
       path: 'portfolios/studio',
       element: withSuspense(PortfolioEditorPage),
     }
     ```
   - Trang `PortfolioEditorPage.tsx` sẽ tự động nhận diện chế độ hoạt động:
     - Nếu có `portfolioId` trên URL (người dùng đã đăng nhập vào portfolio của họ) -> Chế độ **User Remote Mode** (sử dụng API TanStack Query).
     - Nếu không có `portfolioId` hoặc truy cập `/portfolios/studio` -> Chế độ **Guest Local Mode** (sử dụng `useGuestPortfolioStore`).
2. **Banner Thông báo Khách vãng lai (`GuestStudioBanner.tsx`)**:
   - Hiển thị trên đầu thanh điều hướng trong Studio khi ở Guest Mode.
   - Thông báo rõ ràng: "Bạn đang chỉnh sửa ở chế độ Khách vãng lai. Bản nháp được lưu trên trình duyệt của bạn."
   - Nút hành động: "Lưu vào tài khoản / Xuất bản" -> Kích hoạt Modal đăng nhập/đăng ký.

#### 3.3. Luồng Import CV (File Upload & Parser)
Tạo hook & component:
1. **`usePortfolioImport.ts`**:
   - Gọi API `POST /api/v1/cv-parser/parse-file` (`multipart/form-data`).
   - Xử lý trạng thái tải lên (`uploadProgress`), trạng thái xử lý AI (`isAnalyzing`).
   - Chuyển đổi danh sách `SectionDraft[]` thành `Section[]` chuẩn của Portfolio cùng với thông tin cá nhân.
2. **`ImportCvDropzone.tsx`**:
   - Giao diện kéo thả tệp hỗ trợ định dạng `.pdf`, `.docx` (tối đa 10MB).
   - Tích hợp icon, thanh trạng thái tiến trình quét nội dung bằng AI.

#### 3.4. Cải tiến `CreatePortfolioModal.tsx`
Thiết kế lại Step 1 thành giao diện Tab Lựa chọn Trực quan:
- **Tab A: Chọn từ CV có sẵn** (chỉ hiển thị nếu người dùng đã đăng nhập và có ít nhất 1 bản CV).
- **Tab B: Tải lên CV (Import File)**: Nhúng `ImportCvDropzone`. Sau khi quét xong, tự động chuyển sang Step 2 (chọn Template) với nội dung đã được điền sẵn.
- **Tab C: Bắt đầu từ đầu (Tự chỉnh Components)**: Chọn Template và vào ngay Studio với các blocks mẫu mà không đòi hỏi bất kỳ CV nào.

#### 3.5. Cải tiến `TemplateGalleryPage.tsx`
- Khách vãng lai bấm "Dùng mẫu này":
  - **Không còn bị ép chuyển sang `/login`**.
  - Hiển thị Modal tuỳ chọn nhanh:
    1. *"Tự chỉnh sửa mẫu này (Vào Studio ngay)"* -> Khởi tạo `useGuestPortfolioStore` với template được chọn và chuyển hướng tới `/portfolios/studio`.
    2. *"Tải lên tệp CV của bạn để tự động điền"* -> Mở modal kéo thả CV.

#### 3.6. Cơ chế Tự động Di chuyển Dữ liệu sau Đăng nhập (`CallbackPage.tsx`)
- Khi khách bấm "Xuất bản" trong Guest Studio:
  - Lưu cờ: `sessionStorage.setItem('vitaezy_migrate_guest_portfolio', 'true')`.
  - Mở trang Đăng nhập / Đăng ký.
- Sau khi xác thực OAuth2 / JWT hoàn tất tại `CallbackPage.tsx`:
  - Kiểm tra nếu có cờ `vitaezy_migrate_guest_portfolio`:
    - Đọc dữ liệu từ `localStorage` (`vitaezy_guest_portfolio_draft`).
    - Gọi API `POST /api/v1/portfolios` để tạo Portfolio chính thức thuộc tài khoản mới.
    - Xoá cờ và bản nháp `localStorage`.
    - Chuyển hướng người dùng vào `/portfolios/{newPortfolioId}/edit` cùng thông báo thành công.

---

### 4. Xử lý Trường hợp Ngoại lệ & Biên (Edge Cases & Error Handling)

1. **Tệp tải lên không hợp lệ hoặc quét thất bại**:
   - Nếu tệp không phải PDF/DOCX hoặc quá dung lượng (10MB): Báo lỗi ngay tại Client.
   - Nếu tệp là PDF dạng ảnh scan không có text layer: Hiển thị cảnh báo hướng dẫn người dùng dán nội dung văn bản hoặc tự nhập components.
2. **Xung đột Đường dẫn (Slug Collision)**:
   - Khi khách đăng ký và migrate bản nháp lên server, nếu slug đã bị người khác sử dụng, hệ thống tự động sinh hậu tố ngẫu nhiên (ví dụ `nguyen-van-a-2026`) để đảm bảo không bị lỗi trùng lặp.
3. **Template hiển thị khi không có CV**:
   - Các component `PortfolioHero`, `PortfolioProjects`, `PortfolioExperience`, `PortfolioSkills`, `PortfolioEducation` đều có cơ chế fallback hiển thị dữ liệu mẫu sinh động khi danh sách mục trống, giúp giao diện không bị vỡ hoặc trống trải.
4. **Bảo toàn dữ liệu khi người dùng chuyển đổi qua lại giữa các Template**:
   - Giữ nguyên toàn bộ nội dung `customSections` và thông tin ứng viên đã nhập, chỉ thay đổi cấu hình layout và styling của Template mới.

---

### 5. Kế hoạch Kiểm thử (Testing Strategy)

1. **Backend Tests (JUnit 5 & Mockito)**:
   - `PortfolioServiceTest`: Kiểm tra `createPortfolio` thành công khi `cvId == null`.
   - `PortfolioServiceTest`: Kiểm tra `resolveCandidateName` và `resolveCandidateAvatar` ưu tiên `themeConfig`.
   - `PortfolioControllerTest`: Kiểm tra gọi endpoint tạo portfolio không có `cvId`.
2. **Frontend Tests**:
   - Kiểm tra `useGuestPortfolioStore`: Thêm/sửa/xoá section và lưu trữ đúng vào `localStorage`.
   - Kiểm tra `CreatePortfolioModal`: Cả 3 cách bắt đầu (chọn CV, import file, tự chỉnh) đều hoạt động trơn tru.
   - Kiểm thử luồng Guest to User migration: Đăng nhập bảo toàn đầy đủ dữ liệu đã chỉnh sửa.
3. **E2E / Browser Verification**:
   - Truy cập Template Gallery ở chế độ ẩn danh -> Bấm "Dùng mẫu này" -> Vào Studio sửa nội dung -> Bấm Lưu -> Đăng nhập -> Xác nhận Portfolio xuất hiện trong Dashboard.

---

### 6. Cải tiến cho Môi trường Production (Production Readiness)
- **Giới hạn Tần suất AI Parsing (Rate Limiting)**: Áp dụng bucket rate-limit trên IP cho endpoint `/api/v1/cv-parser/parse-file` để ngăn ngừa lạm dụng chi phí LLM từ khách vãng lai.
- **Tối ưu Kích thước Payload JSONB**: Giới hạn tối đa 50 components và kích thước JSONB dưới 1MB mỗi Portfolio.
- **Tối ưu Ảnh tải lên**: Nén ảnh đại diện trước khi lưu vào MinIO/S3 để tối ưu tốc độ tải trang Portfolio.
