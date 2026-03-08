-- Technical Specification Tracking Database Initialization Script
-- This script creates all tables, indexes, and initial data

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table 1: technical_specifications_list
-- Stores master lists of technical specifications
CREATE TABLE technical_specifications_list (
    uid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    version TEXT NOT NULL CHECK (version ~ '^\d{8}$'),
    approver_client TEXT,
    approved_client_date TIMESTAMP,
    approver_security TEXT,
    approved_security_date TIMESTAMP,
    approver_owner TEXT,
    approver_owner_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for technical_specifications_list
CREATE INDEX idx_tech_spec_list_name ON technical_specifications_list(name);
CREATE INDEX idx_tech_spec_list_version ON technical_specifications_list(version);
CREATE INDEX idx_tech_spec_list_approver_client ON technical_specifications_list(approver_client);
CREATE INDEX idx_tech_spec_list_approver_security ON technical_specifications_list(approver_security);
CREATE INDEX idx_tech_spec_list_approver_owner ON technical_specifications_list(approver_owner);
CREATE INDEX idx_tech_spec_list_created_at ON technical_specifications_list(created_at);

-- Table 2: technical_specifications
-- Stores individual specification items linked to a spec list
CREATE TABLE technical_specifications (
    uid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    spec_list_uid UUID NOT NULL REFERENCES technical_specifications_list(uid) ON DELETE CASCADE,
    section_type TEXT NOT NULL CHECK (section_type IN ('B', 'S', 'I')),
    section_id TEXT NOT NULL,
    security_heading TEXT,
    system_value TEXT,
    description TEXT,
    recommended_value TEXT,
    security_rationale TEXT,
    guideline_to_validate TEXT,
    guideline_to_configure TEXT,
    security_value TEXT,
    notes TEXT,
    automatize BOOLEAN DEFAULT FALSE,
    cis_id VARCHAR(50),
    version TEXT NOT NULL CHECK (version ~ '^\d{8}$'),
    status TEXT NOT NULL CHECK (status IN ('Done', 'Out of scope', 'New', 'Changed', 'Removed')),
    comment TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for technical_specifications
CREATE INDEX idx_tech_spec_spec_list_uid ON technical_specifications(spec_list_uid);
CREATE INDEX idx_tech_spec_section_type ON technical_specifications(section_type);
CREATE INDEX idx_tech_spec_section_id ON technical_specifications(section_id);
CREATE INDEX idx_tech_spec_status ON technical_specifications(status);
CREATE INDEX idx_tech_spec_cis_id ON technical_specifications(cis_id);
CREATE INDEX idx_tech_spec_version ON technical_specifications(version);

-- Table 3: comments
-- Stores comments for specification sections
CREATE TABLE comments (
    uid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    spec_section_uid UUID NOT NULL REFERENCES technical_specifications(uid) ON DELETE CASCADE,
    comment_owner TEXT NOT NULL,
    text TEXT NOT NULL,
    date TIMESTAMP DEFAULT NOW(),
    username TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for comments
CREATE INDEX idx_comments_spec_section_uid ON comments(spec_section_uid);
CREATE INDEX idx_comments_username ON comments(username);
CREATE INDEX idx_comments_date ON comments(date);

-- Table 4: change_history
-- Stores full field-level diff tracking for audit trail
CREATE TABLE change_history (
    uid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type TEXT NOT NULL CHECK (entity_type IN ('spec_list', 'specification')),
    entity_uid UUID NOT NULL,
    changed_by TEXT NOT NULL,
    changed_at TIMESTAMP DEFAULT NOW(),
    changes JSONB NOT NULL
);

-- Create indexes for change_history
CREATE INDEX idx_change_history_entity_type ON change_history(entity_type);
CREATE INDEX idx_change_history_entity_uid ON change_history(entity_uid);
CREATE INDEX idx_change_history_changed_by ON change_history(changed_by);
CREATE INDEX idx_change_history_changed_at ON change_history(changed_at);

-- Create a composite index for common queries
CREATE INDEX idx_change_history_entity ON change_history(entity_type, entity_uid);

-- Create trigger function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to tables that need auto-updating
CREATE TRIGGER update_technical_specifications_list_updated_at
    BEFORE UPDATE ON technical_specifications_list
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_technical_specifications_updated_at
    BEFORE UPDATE ON technical_specifications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Grant necessary permissions (adjust user as needed)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO tech_spec_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO tech_spec_user;

-- Comments for documentation
COMMENT ON TABLE technical_specifications_list IS 'Master lists of technical specifications with approval tracking';
COMMENT ON TABLE technical_specifications IS 'Individual specification items with full security configuration details';
COMMENT ON TABLE comments IS 'User comments on specification sections';
COMMENT ON TABLE change_history IS 'Full audit trail of all changes with field-level diffs';

COMMENT ON COLUMN technical_specifications_list.version IS 'Version in YYYYMMDD format';
COMMENT ON COLUMN technical_specifications.section_type IS 'Section type: B=Basic, S=Security, I=Infrastructure';
COMMENT ON COLUMN technical_specifications.status IS 'Current status: Done, Out of scope, New, Changed, Removed';
COMMENT ON COLUMN change_history.changes IS 'JSONB storing field_name: {old: value, new: value}';
