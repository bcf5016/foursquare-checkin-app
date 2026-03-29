-- 003_create_checkins_table.sql
CREATE TABLE IF NOT EXISTS checkins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Foreign keys
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,

    -- Foursquare check-in data
    foursquare_checkin_id VARCHAR(100) UNIQUE NOT NULL,
    checkin_date TIMESTAMP NOT NULL,

    -- Optional check-in metadata
    shout TEXT,              -- User's comment/note
    timezone_offset INTEGER, -- Minutes from UTC

    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT unique_user_venue_checkin UNIQUE (user_id, foursquare_checkin_id)
);

CREATE INDEX IF NOT EXISTS idx_checkins_user_id ON checkins (user_id);
CREATE INDEX IF NOT EXISTS idx_checkins_venue_id ON checkins (venue_id);
CREATE INDEX IF NOT EXISTS idx_checkins_date ON checkins (checkin_date DESC);
CREATE INDEX IF NOT EXISTS idx_checkins_foursquare_id ON checkins (foursquare_checkin_id);

-- Composite index for frequency queries
CREATE INDEX IF NOT EXISTS idx_checkins_user_venue ON checkins (user_id, venue_id);
