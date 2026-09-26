-- Cho phép cv_id mang giá trị NULL để hỗ trợ Portfolio độc lập
ALTER TABLE portfolios ALTER COLUMN cv_id DROP NOT NULL;

-- Cập nhật ràng buộc khóa ngoại: khi CV bị xoá, gán cv_id = NULL thay vì xoá luôn Portfolio
ALTER TABLE portfolios DROP CONSTRAINT IF EXISTS portfolios_cv_id_fkey;
ALTER TABLE portfolios ADD CONSTRAINT portfolios_cv_id_fkey 
    FOREIGN KEY (cv_id) REFERENCES cvs(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_portfolios_cv_id_nullable ON portfolios(cv_id);
