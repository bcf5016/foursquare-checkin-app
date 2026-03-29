-- 005_create_photos_table.sql
CREATE TABLE IF NOT EXISTS photos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    checkin_id UUID REFERENCES checkins(id) ON DELETE SET NULL,

    -- File storage
    file_path VARCHAR(500) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type VARCHAR(50) NOT NULL,

    -- Image info
    width INTEGER,
    height INTEGER,
    thumbnail_path VARCHAR(500),

    -- EXIF metadata
    photo_taken_at TIMESTAMP,
    photo_latitude DECIMAL(10, 8),
    photo_longitude DECIMAL(11, 8),
    camera_make VARCHAR(100),
    camera_model VARCHAR(100),

    -- Matching metadata
    match_confidence DECIMAL(5, 2), -- 0-100
    match_method VARCHAR(50), -- 'auto_exact', 'auto_nearby', 'manual', 'no_match'
    match_distance_meters DECIMAL(10, 2),
    match_time_diff_seconds INTEGER,
    is_primary BOOLEAN DEFAULT false,

    processing_status VARCHAR(50) DEFAULT 'processed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_photos_user_id ON photos (user_id);
CREATE INDEX IF NOT EXISTS idx_photos_checkin_id ON photos (checkin_id);
CREATE INDEX IF NOT EXISTS idx_photos_taken_at ON photos (photo_taken_at DESC);
CREATE INDEX IF NOT EXISTS idx_photos_unmatched ON photos (user_id, checkin_id) WHERE checkin_id IS NULL;
