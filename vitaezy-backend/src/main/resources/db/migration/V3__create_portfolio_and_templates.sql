CREATE TABLE templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(50) NOT NULL,
    description TEXT,
    thumbnail_url VARCHAR(512),
    layout_config JSONB NOT NULL DEFAULT '{}',
    is_default BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE portfolios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    cv_id UUID NOT NULL REFERENCES cvs(id) ON DELETE CASCADE,
    template_id UUID REFERENCES templates(id),
    slug VARCHAR(100) UNIQUE,
    theme_config JSONB NOT NULL DEFAULT '{}',
    is_public BOOLEAN NOT NULL DEFAULT false,
    view_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    created_by VARCHAR(255),
    updated_by VARCHAR(255)
);

CREATE INDEX idx_portfolios_user_id ON portfolios(user_id);
CREATE INDEX idx_portfolios_slug ON portfolios(slug);
CREATE INDEX idx_portfolios_cv_id ON portfolios(cv_id);
CREATE INDEX idx_templates_category ON templates(category);

-- Seed default templates
INSERT INTO templates (name, category, description, layout_config, is_default) VALUES
('Minimalist Pro', 'TECH', 'Clean, minimal layout perfect for developers and tech professionals', '{"layout":"single-column","headerStyle":"compact","sectionSpacing":"normal","showPhoto":true,"accentPosition":"left-border"}', true),
('Developer Dark', 'TECH', 'Dark theme with code-inspired typography for developers', '{"layout":"single-column","headerStyle":"full-width","sectionSpacing":"compact","showPhoto":false,"accentPosition":"none","darkMode":true}', false),
('Creative Canvas', 'CREATIVE', 'Visual-heavy layout with gallery support for designers', '{"layout":"two-column","headerStyle":"hero","sectionSpacing":"wide","showPhoto":true,"accentPosition":"background","galleryEnabled":true}', false),
('Portfolio Showcase', 'CREATIVE', 'Project-focused layout highlighting visual work', '{"layout":"masonry","headerStyle":"minimal","sectionSpacing":"wide","showPhoto":true,"accentPosition":"none","galleryEnabled":true}', false),
('Corporate Classic', 'BUSINESS', 'Traditional professional layout, ATS-friendly', '{"layout":"single-column","headerStyle":"traditional","sectionSpacing":"normal","showPhoto":false,"accentPosition":"top-bar"}', false),
('Executive Brief', 'BUSINESS', 'Concise executive-style resume with clear hierarchy', '{"layout":"two-column","headerStyle":"sidebar","sectionSpacing":"compact","showPhoto":true,"accentPosition":"sidebar"}', false);
