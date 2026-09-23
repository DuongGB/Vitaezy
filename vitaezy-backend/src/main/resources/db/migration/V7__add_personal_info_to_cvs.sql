ALTER TABLE cvs ADD COLUMN personal_info JSONB DEFAULT '{}' NOT NULL;
CREATE INDEX idx_cvs_personal_info ON cvs USING GIN(personal_info);
