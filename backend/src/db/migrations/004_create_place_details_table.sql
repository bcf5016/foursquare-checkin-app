-- 004_create_place_details_table.sql
CREATE TABLE IF NOT EXISTS place_details (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Foreign key
    venue_id UUID UNIQUE NOT NULL REFERENCES venues(id) ON DELETE CASCADE,

    -- Google Places data (stored as JSON for flexibility)
    rating DECIMAL(2, 1),              -- e.g., 4.5
    user_ratings_total INTEGER,         -- Number of ratings
    price_level INTEGER,                -- 0-4 scale
    phone_number VARCHAR(50),
    website VARCHAR(500),
    opening_hours JSONB,                -- Store hours as JSON
    photos JSONB,                       -- Array of photo references
    reviews JSONB,                      -- Sample reviews

    -- Full JSON response (for any additional data)
    raw_response JSONB,

    -- Cache metadata
    cached_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    cache_expires_at TIMESTAMP NOT NULL,

    CONSTRAINT valid_rating CHECK (rating IS NULL OR rating BETWEEN 0 AND 5),
    CONSTRAINT valid_price_level CHECK (price_level IS NULL OR price_level BETWEEN 0 AND 4)
);

CREATE INDEX IF NOT EXISTS idx_place_details_venue_id ON place_details (venue_id);
CREATE INDEX IF NOT EXISTS idx_place_details_cached_at ON place_details (cached_at);
CREATE INDEX IF NOT EXISTS idx_place_details_expires ON place_details (cache_expires_at);

-- View for venues with cached place details
CREATE OR REPLACE VIEW venues_with_place_details AS
SELECT
    v.*,
    pd.rating,
    pd.user_ratings_total,
    pd.price_level,
    pd.phone_number,
    pd.website,
    pd.opening_hours,
    pd.photos,
    pd.cached_at as place_details_cached_at
FROM venues v
LEFT JOIN place_details pd ON v.id = pd.venue_id
WHERE pd.cache_expires_at > CURRENT_TIMESTAMP OR pd.cache_expires_at IS NULL;
