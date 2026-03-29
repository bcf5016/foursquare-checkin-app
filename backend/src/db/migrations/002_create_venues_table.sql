-- 002_create_venues_table.sql
CREATE TABLE IF NOT EXISTS venues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Foursquare venue data
    foursquare_venue_id VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,

    -- Address information
    address VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    postal_code VARCHAR(20),

    -- Venue category (from Foursquare)
    category VARCHAR(100),
    category_icon_url VARCHAR(500),

    -- Google Places integration
    google_place_id VARCHAR(255),
    google_place_fetched_at TIMESTAMP,

    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT valid_venue_coordinates CHECK (
        latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180
    )
);

CREATE INDEX IF NOT EXISTS idx_venues_foursquare_id ON venues (foursquare_venue_id);
CREATE INDEX IF NOT EXISTS idx_venues_coordinates ON venues (latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_venues_google_place_id ON venues (google_place_id);
CREATE INDEX IF NOT EXISTS idx_venues_category ON venues (category);

CREATE TRIGGER update_venues_updated_at
    BEFORE UPDATE ON venues
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
