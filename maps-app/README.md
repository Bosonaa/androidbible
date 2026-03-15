# Maps Location Data App

A full-stack web app to add, view, edit, and delete data-rich pin locations on Google Maps.

**Stack:** TypeScript · Node.js/Express · SQLite (better-sqlite3) · Google Maps JavaScript API

---

## Features

- Click anywhere on the map to drop a pin and add location data
- Store title, category, address, description, and custom key-value attributes per pin
- Pins are colour-coded by category
- View, edit, and delete existing pins
- Data persisted in a local SQLite database
- REST API (`/api/locations`) for full CRUD operations

## Setup

### 1. Install dependencies
```bash
cd maps-app
npm install
```

### 2. Get a Google Maps API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Enable **Maps JavaScript API**
3. Create an API key
4. Replace `YOUR_API_KEY` in `public/index.html`:
   ```html
   <script src="https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY&callback=initMap&libraries=marker" ...>
   ```

### 3. Build
```bash
npm run build
```

### 4. Start
```bash
npm start
# Server runs at http://localhost:3000
```

### Development (auto-reload)
```bash
# Terminal 1 — server with hot reload
npm run dev

# Terminal 2 — TypeScript client watch
npm run dev:client
```

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/locations` | List all locations |
| GET | `/api/locations/:id` | Get single location |
| POST | `/api/locations` | Create location |
| PUT | `/api/locations/:id` | Update location |
| DELETE | `/api/locations/:id` | Delete location |

### Create/Update body
```json
{
  "title": "My Place",
  "description": "Some notes",
  "category": "restaurant",
  "latitude": -6.2,
  "longitude": 106.816,
  "address": "123 Main St",
  "attributes": [
    { "key": "phone", "value": "+1-555-0100" },
    { "key": "hours", "value": "9am - 9pm" }
  ]
}
```

## Categories
`general` · `restaurant` · `landmark` · `hotel` · `park` · `shop` · `hospital` · `school` · `transport` · `other`
