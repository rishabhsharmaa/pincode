# 📍 Bangalore Pincode Explorer

A modern full-stack web application to search, browse, and explore **400+ Bangalore pincodes** and their mapped area names, post offices, taluks, and delivery details.

**[Live Demo →](#)** _(deploy link here after hosting)_

---

## ✨ Features

- 🔍 **Search by Pincode** — Enter any 6-digit Bangalore pincode to find all associated post offices and areas
- 🏘️ **Search by Locality** — Type a locality name (e.g. "Koramangala", "Indiranagar", "HSR") to find matching pincodes
- 📋 **Browse All Pincodes** — Paginated, sortable directory of all 441 Bangalore post offices
- 📄 **Pincode Detail View** — Full post office details: area name, taluk, district, division, office type, delivery status
- 🏷️ **Nearby Pincodes** — Each detail view shows pincodes in the same postal district
- ⚡ **Instant Search** — Debounced search with popular locality chips for quick access
- 📱 **Responsive Design** — Works beautifully on desktop and mobile
- 💎 **Modern UI** — Glassmorphic dark theme with smooth animations

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19 (Vite), Tailwind CSS v4, Lucide Icons |
| **Backend** | Node.js, Express.js |
| **Database** | SQLite (local) / PostgreSQL (production) via Prisma ORM |
| **API** | RESTful JSON endpoints with pagination, search, and validation |

---

## 📂 Project Structure

```
pincode/
├── client/                          # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx           # Navigation bar with tab switching
│   │   │   ├── SearchBar.jsx        # Dual-mode search (pincode/locality)
│   │   │   ├── PincodeCard.jsx      # Result card with copy & badges
│   │   │   ├── PincodeModal.jsx     # Pincode detail modal
│   │   │   ├── BrowseTable.jsx      # Paginated sortable data table
│   │   │   └── Footer.jsx           # Footer with data attribution
│   │   ├── services/
│   │   │   └── api.js               # API client (Axios)
│   │   ├── App.jsx                  # Main app with tab routing
│   │   ├── index.css                # Design system & Tailwind
│   │   └── main.jsx                 # Entry point
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                          # Backend (Express + Prisma)
│   ├── prisma/
│   │   ├── schema.prisma            # Database schema
│   │   ├── fetchData.js             # Fetches real data from India Post API
│   │   └── seed.js                  # Seeds database from fetched JSON
│   ├── data/
│   │   └── bangalore_pincodes.json  # Cached dataset (441 records)
│   ├── src/
│   │   ├── routes/
│   │   │   ├── pincodes.js          # /api/pincodes endpoints
│   │   │   ├── areas.js             # /api/areas search endpoint
│   │   │   └── health.js            # /api/health check
│   │   ├── db.js                    # Prisma client singleton
│   │   └── index.js                 # Express server entry
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 📡 API Documentation

Base URL: `http://localhost:5000`

### Health Check
```
GET /api/health
```
```json
{ "status": "ok", "service": "Bangalore Pincode Explorer API", "timestamp": "..." }
```

### List Pincodes (Paginated)
```
GET /api/pincodes?page=1&limit=20&search=&sortBy=pincode&order=asc
```

| Param | Type | Default | Description |
|---|---|---|---|
| `page` | int | 1 | Page number |
| `limit` | int | 20 | Items per page (max 100) |
| `search` | string | – | Filter by pincode or area name |
| `taluk` | string | – | Filter by taluk name |
| `sortBy` | string | pincode | Sort field: `pincode`, `areaName`, `taluk`, `district` |
| `order` | string | asc | Sort order: `asc` or `desc` |

**Response:**
```json
{
  "data": [
    {
      "id": 1, "pincode": "560001", "areaName": "Bangalore",
      "taluk": "Bangalore North", "district": "Bangalore",
      "state": "Karnataka", "division": "Bangalore GPO",
      "officeType": "Head Post Office", "deliveryStatus": "Delivery"
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 441, "totalPages": 23 }
}
```

### Pincode Detail
```
GET /api/pincodes/560034
```
Returns all post offices for a specific 6-digit pincode plus nearby pincodes (same first 4 digits).

**Response:**
```json
{
  "pincode": "560034",
  "areas": [
    { "areaName": "Koramangala", "taluk": "Bangalore South", "district": "Bangalore", ... },
    { "areaName": "Koramangala I Block", ... },
    { "areaName": "St. John's Medical College", ... }
  ],
  "nearby": ["560001", "560002", "560003", "560004", "560005"]
}
```

### Search by Area Name
```
GET /api/areas?search=Koramangala&page=1&limit=20
```

| Param | Type | Required | Description |
|---|---|---|---|
| `search` | string | ✅ (min 2 chars) | Partial area name match |
| `page` | int | No | Page number |
| `limit` | int | No | Items per page |

### Stats
```
GET /api/pincodes/stats
```
Returns aggregate counts: unique pincodes, taluks, districts, delivery coverage.

---

## 📊 Data Source

**All pincode data is sourced from the [India Post Pincode API](https://api.postalpincode.in)** — the official India Post Pincode Directory.

The `server/prisma/fetchData.js` script:
1. Iterates through Bangalore pincode ranges: **560001–560117** and **562101–562162**
2. Calls `GET https://api.postalpincode.in/pincode/{pincode}` for each code
3. Filters results to Karnataka / Bangalore-district entries only
4. Saves the cleaned dataset to `server/data/bangalore_pincodes.json`

**Current dataset:** 441 post offices across 131 unique pincodes, 26 taluks, 3 districts.

To re-fetch fresh data from the API:
```bash
cd server
npm run seed:fetch    # Downloads from api.postalpincode.in (~1 min)
npm run seed          # Seeds the database from the downloaded JSON
```

---

## 🚀 Setup Instructions (Local Development)

### Prerequisites
- Node.js 18+ and npm

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/bangalore-pincode-explorer.git
cd bangalore-pincode-explorer
```

### 2. Backend setup
```bash
cd server
cp .env.example .env          # Uses SQLite by default — no DB setup needed
npm install
npm run seed                   # Creates SQLite DB and seeds 441 records
npm run dev                    # Starts backend on http://localhost:5000
```

### 3. Frontend setup (in a new terminal)
```bash
cd client
npm install
npm run dev                    # Starts frontend on http://localhost:3000
```

### 4. Open the app
Visit **http://localhost:3000** — the Vite dev server proxies API calls to the backend automatically.

### Environment Variables

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `file:./dev.db` | Prisma database URL (SQLite for local, PostgreSQL for production) |
| `PORT` | `5000` | Backend server port |
| `VITE_API_URL` | _(empty)_ | API base URL for frontend (leave empty for Vite proxy in dev) |

---

## 🖼️ Screenshots

_(Add 2-3 screenshots of the app here after running locally)_

---

## 🔮 Future Improvements

- 🗺️ **Map View** — Interactive Leaflet/OpenStreetMap with pin markers for each pincode
- 🌙 **Dark/Light Mode Toggle** — Theme switcher
- 📊 **Stats Dashboard** — Visual charts showing distribution by taluk, delivery coverage
- 🔤 **Autocomplete/Typeahead** — Real-time suggestions while typing
- 📍 **Nearby Pincodes** — Enhanced proximity search using pincode prefixes
- 🗄️ **Redis Caching** — In-memory cache layer (data is static)
- ☁️ **Production Deployment** — Frontend on Vercel, Backend on Render, DB on Supabase

---

## 👤 Author

Built with ❤️ for the Bangalore Pincode Explorer project.

---

## 📝 License

MIT
