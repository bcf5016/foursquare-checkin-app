# Foursquare Check-In Visualization App

A full-stack web application that visualizes your Foursquare check-ins on an interactive map with frequency-based marker sizing and Google Places API integration.

## Features

- **Foursquare OAuth Integration** - Secure authentication and automatic check-in sync
- **Interactive Map Visualization** - Leaflet-based map with OpenStreetMap tiles
- **Frequency-Based Markers** - Marker sizes scale logarithmically based on visit counts
- **Google Places Integration** - Enriched venue data with ratings, reviews, photos, and hours
- **Advanced Filtering** - Filter venues by name and minimum visit count
- **Check-In Statistics** - Track total check-ins, unique venues, and visit patterns
- **Responsive Design** - Works seamlessly on desktop and mobile devices

## Architecture

- **Backend**: Node.js + Express + PostgreSQL
- **Frontend**: React 18 + Vite + Leaflet
- **Database**: PostgreSQL with optimized indexes
- **External APIs**: Foursquare API v2, Google Places API

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- Foursquare Developer Account ([Create one here](https://foursquare.com/developers/apps))
- Google Cloud Platform Account with Places API enabled

## Setup Instructions

### 1. Clone the Repository

```bash
cd /path/to/your/projects
cd foursquare-checkin-app
```

### 2. Set Up Foursquare OAuth

1. Go to [Foursquare Developers](https://foursquare.com/developers/apps)
2. Create a new app
3. Set the redirect URI to: `http://localhost:5000/api/auth/foursquare/callback`
4. Note your Client ID and Client Secret

### 3. Set Up Google Places API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or use existing)
3. Enable "Places API" and "Maps JavaScript API"
4. Create credentials (API Key)
5. Restrict the API key to your domain (optional but recommended)

### 4. Database Setup

```bash
# Create PostgreSQL database
createdb foursquare_checkins

# Run migrations (after setting up backend .env)
cd backend
npm run migrate
```

### 5. Backend Configuration

```bash
cd backend

# Copy environment template
cp .env.example .env

# Edit .env with your credentials
nano .env
```

Required environment variables:

```env
# Database
DB_HOST=localhost
DB_NAME=foursquare_checkins
DB_USER=your_postgres_user
DB_PASSWORD=your_postgres_password

# Foursquare
FOURSQUARE_CLIENT_ID=your_client_id
FOURSQUARE_CLIENT_SECRET=your_client_secret

# Google Places
GOOGLE_PLACES_API_KEY=your_google_api_key

# Security
JWT_SECRET=your_random_secret_key
```

Install dependencies and start the backend:

```bash
npm install
npm run dev
```

Backend will run on http://localhost:5000

### 6. Frontend Configuration

```bash
cd ../frontend

# Copy environment template
cp .env.example .env

# Edit if needed (default should work)
nano .env
```

Install dependencies and start the frontend:

```bash
npm install
npm run dev
```

Frontend will run on http://localhost:5173

## Usage

1. **Login**: Visit http://localhost:5173 and click "Connect with Foursquare"
2. **Authorize**: Grant permission to access your Foursquare check-ins
3. **Sync**: The app will automatically sync your check-ins (this may take a minute)
4. **Explore**: View your check-ins on the map with frequency-based markers
5. **Filter**: Use the sidebar to filter venues by name or minimum visits
6. **Details**: Click on any marker to see venue details and Google Places data

## Project Structure

```
foursquare-checkin-app/
├── backend/
│   ├── src/
│   │   ├── config/           # Database, API configurations
│   │   ├── controllers/      # Request handlers
│   │   ├── models/           # Database models
│   │   ├── services/         # Business logic
│   │   ├── routes/           # API routes
│   │   ├── middleware/       # Auth, error handling
│   │   ├── utils/            # Marker sizing, validators
│   │   └── db/migrations/    # Database migrations
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/       # React components
    │   ├── services/         # API services
    │   ├── contexts/         # React contexts
    │   ├── hooks/            # Custom hooks
    │   └── utils/            # Utilities
    └── package.json
```

## API Endpoints

### Authentication
- `GET /api/auth/foursquare` - Initiate OAuth flow
- `GET /api/auth/foursquare/callback` - OAuth callback
- `POST /api/auth/sync` - Manually trigger sync
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Venues
- `GET /api/venues` - Get all venues with frequency data
- `GET /api/venues/:id` - Get specific venue
- `GET /api/venues/top` - Get top N most visited venues
- `GET /api/venues/search?q=query` - Search venues by name

### Check-ins
- `GET /api/checkins` - Get all check-ins
- `GET /api/checkins/stats` - Get statistics
- `GET /api/checkins/recent?days=30` - Get recent check-ins
- `GET /api/checkins/by-venue/:venueId` - Get venue check-ins

### Google Places
- `GET /api/places/venue/:venueId` - Get cached place details
- `POST /api/places/fetch/:venueId` - Force refresh place details

## Marker Sizing Algorithm

Markers are sized using logarithmic scaling to avoid extremely large markers:

```javascript
size = minSize + (log(checkinCount) / log(maxCheckins)) * (maxSize - minSize)
```

**Color Gradient:**
- Blue (#3388ff): 1-2 visits
- Orange (#ffaa00): 3-4 visits
- Dark Orange (#ff7700): 5-7 visits
- Red (#ff4444): 8+ visits

## Google Places Integration

- **Caching**: Place details are cached for 30 days
- **Lazy Loading**: Data is fetched on-demand when clicking markers
- **Threshold**: Only venues with 3+ check-ins fetch Google data (configurable)
- **Data Included**: Ratings, reviews, photos, phone, website, opening hours

## Performance Optimizations

- Database indexes on foreign keys and frequently queried columns
- 30-day caching for Google Places API responses
- Lazy loading of venue details
- Connection pooling for PostgreSQL
- Marker clustering for improved map performance

## Troubleshooting

### OAuth Redirect Error

Ensure your Foursquare redirect URI exactly matches:
```
http://localhost:5000/api/auth/foursquare/callback
```

### Database Connection Error

Verify PostgreSQL is running and credentials are correct:
```bash
psql -h localhost -U your_user -d foursquare_checkins
```

### Port Already in Use

Change the port in `.env` files:
- Backend: `PORT=5001`
- Frontend: Update `vite.config.js` server port

### Google Places Not Loading

- Verify API key is correct and Places API is enabled
- Check API key restrictions in Google Cloud Console
- Ensure venue has 3+ check-ins (default threshold)

## Future Enhancements

- Heatmap visualization option
- Export check-ins as CSV/JSON
- Statistics dashboard with charts
- Social features (compare with friends)
- Auto-sync background job
- Photo upload for custom venue images
- Custom notes and tags for check-ins

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues or questions, please open an issue on GitHub.
