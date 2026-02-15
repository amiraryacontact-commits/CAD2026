-- ============================================
-- Dizayn.pro Smart Building Platform
-- Database Schema Migration
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROJECTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    location TEXT,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'in_progress', 'completed')),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- BUILDINGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS buildings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    building_type TEXT CHECK (building_type IN ('residential', 'commercial', 'industrial', 'mixed')),
    floors_count INTEGER DEFAULT 1,
    total_area NUMERIC(10, 2),
    parameters JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- SCENES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS scenes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    thumbnail_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- ASSETS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_type TEXT,
    file_size INTEGER,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_buildings_project_id ON buildings(project_id);
CREATE INDEX IF NOT EXISTS idx_scenes_building_id ON scenes(building_id);
CREATE INDEX IF NOT EXISTS idx_assets_project_id ON assets(project_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenes ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;

-- Projects Policies
CREATE POLICY "Users can view their own projects"
    ON projects FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own projects"
    ON projects FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects"
    ON projects FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects"
    ON projects FOR DELETE
    USING (auth.uid() = user_id);

-- Buildings Policies
CREATE POLICY "Users can view buildings of their projects"
    ON buildings FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = buildings.project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create buildings in their projects"
    ON buildings FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = buildings.project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update buildings in their projects"
    ON buildings FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = buildings.project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete buildings in their projects"
    ON buildings FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = buildings.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Scenes Policies
CREATE POLICY "Users can view scenes of their buildings"
    ON scenes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM buildings
            JOIN projects ON projects.id = buildings.project_id
            WHERE buildings.id = scenes.building_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create scenes in their buildings"
    ON scenes FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM buildings
            JOIN projects ON projects.id = buildings.project_id
            WHERE buildings.id = scenes.building_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update scenes in their buildings"
    ON scenes FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM buildings
            JOIN projects ON projects.id = buildings.project_id
            WHERE buildings.id = scenes.building_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete scenes in their buildings"
    ON scenes FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM buildings
            JOIN projects ON projects.id = buildings.project_id
            WHERE buildings.id = scenes.building_id
            AND projects.user_id = auth.uid()
        )
    );

-- Assets Policies
CREATE POLICY "Users can view assets of their projects"
    ON assets FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = assets.project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can upload assets to their projects"
    ON assets FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = assets.project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete assets from their projects"
    ON assets FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = assets.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for projects table
CREATE TRIGGER update_projects_updated_at
    BEFORE UPDATE ON projects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- STORAGE BUCKETS
-- ============================================
-- Run these in Supabase Dashboard > Storage:
-- 1. Create bucket: 'avatars' (public)
-- 2. Create bucket: 'project-assets' (public)
-- 3. Create bucket: 'scene-thumbnails' (public)
