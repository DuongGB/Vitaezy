-- V12: Add bilingual support (Vietnamese name and description) for templates
ALTER TABLE templates 
ADD COLUMN IF NOT EXISTS name_vi VARCHAR(100),
ADD COLUMN IF NOT EXISTS description_vi TEXT;

-- Update existing default templates with rich Vietnamese localized content
UPDATE templates 
SET name_vi = 'Tối Giản Chuyên Nghiệp',
    description_vi = 'Bố cục 1 cột tối giản, sắc nét tối ưu cho kỹ sư công nghệ, lập trình viên và kiến trúc sư hệ thống'
WHERE name = 'Minimalist Pro';

UPDATE templates 
SET name_vi = 'Lập Trình Viên Dark Mode',
    description_vi = 'Giao diện nền tối phong cách terminal lập trình viên hiện đại, kiểu chữ code chuyên dụng'
WHERE name = 'Developer Dark';

UPDATE templates 
SET name_vi = 'Khung Hình Sáng Tạo',
    description_vi = 'Thiết kế visual-heavy dạng lưới tích hợp thư viện gallery ảnh cho Designer và Nghệ sĩ thị giác'
WHERE name = 'Creative Canvas';

UPDATE templates 
SET name_vi = 'Trưng Bày Portfolio',
    description_vi = 'Bố cục bento masonry hiện đại tập trung làm nổi bật dự án thực tế và tác phẩm sáng tạo'
WHERE name = 'Portfolio Showcase';

UPDATE templates 
SET name_vi = 'Doanh Nghiệp Kinh Điển',
    description_vi = 'Bố cục truyền thống doanh nghiệp, phân cấp rõ ràng, tối ưu vượt qua hệ thống quét ATS'
WHERE name = 'Corporate Classic';

UPDATE templates 
SET name_vi = 'Bản Tóm Tắt Quản Lý',
    description_vi = 'Hồ sơ executive 2 cột súc tích, làm nổi bật năng lực lãnh đạo, chỉ số tăng trưởng và tác động chiến lược'
WHERE name = 'Executive Brief';
