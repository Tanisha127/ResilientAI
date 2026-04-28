# ResilientAI — Smart Logistics & Dynamic Supply Chain Optimizer

A full-stack project with AI-based demand prediction, Dijkstra route optimization, real-time disruption handling, ETA prediction, and sustainability tracking.
---

## Deployed Link - https://resilient-ai-rose.vercel.app/
## 📁 Project Structure

```
resilientai/
├── frontend/               # React.js + Tailwind CSS
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.js
│   │   ├── index.css
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── TopBar.jsx
│   │   │   ├── MapView.jsx
│   │   │   └── Footer.jsx
│   │   └── pages/
│   │       ├── LoginPage.jsx
│   │       ├── DashboardPage.jsx
│   │       ├── OverviewPage.jsx
│   │       ├── DemandPage.jsx
│   │       ├── RoutesPage.jsx
│   │       ├── SimulationPage.jsx
│   │       ├── ETAPage.jsx
│   │       ├── AlertsPage.jsx
│   │       └── SustainabilityPage.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend/                # Node.js + Express + MongoDB
│   ├── server.js
│   ├── package.json
│   ├── .env
│   ├── models/
│   │   └── Order.js
│   └── routes/
│       ├── orders.js
│       ├── demand.js
│       ├── routeOptimization.js
│       ├── simulate.js
│       ├── alerts.js
│       └── eta.js
│
└── ml-model/               # Python ML module
    ├── predict_demand.py
    ├── requirements.txt
    └── data/
        └── sample_orders.csv
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+
- Python 3.9+
- MongoDB (local or Atlas — optional, app works in mock mode without it)

---

### 1. ML Module Setup

```bash
cd ml-model
pip install -r requirements.txt

# Test it works:
python3 predict_demand.py data/sample_orders.csv
```

---

### 2. Backend Setup

```bash
cd backend
npm install

# Edit .env if needed (MongoDB URI, port)
# Then start:
npm run dev        # development with nodemon
# OR
npm start          # production
```

Backend runs on: **http://localhost:5000**

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs on: **http://localhost:3000**

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders/upload` | Upload CSV order data |
| GET | `/api/orders` | Get all orders |
| GET | `/api/demand/predict` | Run ML demand prediction |
| POST | `/api/routes/optimize` | Optimize delivery routes |
| POST | `/api/routes/block` | Block a route (simulate disruption) |
| POST | `/api/routes/unblock` | Clear all blocks |
| GET | `/api/routes/graph` | Get full city graph |
| POST | `/api/simulate/disruption` | Simulate traffic disruption |
| POST | `/api/simulate/demand-spike` | Simulate demand spike |
| GET | `/api/simulate/active` | Get active simulations |
| GET | `/api/eta/all` | Get ETA for all deliveries |
| POST | `/api/eta/update-traffic` | Update traffic multiplier |
| GET | `/api/alerts` | Get all alerts |
| PATCH | `/api/alerts/:id/read` | Mark alert as read |
| GET | `/api/health` | Server health check |

---

## 🌐 WebSocket Events

Connect to `ws://localhost:5000` for real-time updates:

| Event | Description |
|-------|-------------|
| `CONNECTED` | Initial connection confirmation |
| `ORDERS_UPLOADED` | New CSV uploaded |
| `PREDICTION_COMPLETE` | ML prediction finished |
| `DISRUPTION_ALERT` | Disruption simulation triggered |
| `DEMAND_SPIKE` | Demand spike simulated |
| `ROUTE_BLOCKED` | Route blocked |
| `ROUTES_CLEARED` | All routes unblocked |
| `ETA_UPDATE` | Traffic multiplier changed |
| `NEW_ALERT` | New smart alert generated |

---

## 🧠 How Each Feature Works

### 1. Demand Prediction (AI/ML)
- Uses **RandomForest Regressor** from scikit-learn
- Engineers time-series features: day of week, month, lag features, rolling averages
- Trains on historical CSV data, predicts 30 days ahead
- Returns daily predictions, weekly trends, demand spikes, and model accuracy (R² score)
- Falls back to mock predictions if Python is unavailable

### 2. Route Optimization
- Implements **Dijkstra's shortest path algorithm** in Node.js
- City graph: 2 warehouses → 4 hubs → 8 zones → 10 delivery points
- Considers distance, traffic multiplier per edge
- Calculates **carbon emissions** (kg CO₂) per route
- Supports blocking edges to simulate road closures

### 3. Real-Time Disruption Handling
- **WebSocket** server broadcasts disruption events instantly
- Frontend subscribes and shows live toast notifications
- Automatically suggests 4 alternative strategies when a disruption occurs

### 4. ETA Prediction
- ETA = distance / (speed / traffic_multiplier)
- Dynamic updates when traffic or disruption multipliers change
- Per-delivery tracking with driver, load, zone, delay flags

### 5. Sustainability Tracking
- Carbon: truck = 0.27 kg CO₂/km, van = 0.15, electric = 0.05
- Dashboard shows total emissions, eco route savings, vehicle breakdown

### 6. Smart Alerts
- Pre-seeded alerts for demand spike, delivery delay, low stock, eco suggestion
- New alerts auto-generated when disruptions are simulated
- Real-time delivery via WebSocket

---

## 🎯 Demo Script for Judges

1. **Login** → use the "Admin Demo" quick button
2. **Overview** → show live KPI cards, recent alerts panel
3. **Demand** → click "Predict Demand" → show 30-day forecast chart and model accuracy
4. **Routes** → click "Optimize Routes" → show Dijkstra paths with carbon estimates
5. **Simulation** → click "Simulate Traffic Jam" → watch real-time alert appear
6. **ETA** → show per-delivery ETA; use traffic slider to update dynamically
7. **Alerts** → show smart alert panel with severity badges
8. **Sustainability** → show carbon tracker and eco route suggestions
9. **Upload CSV** → drag your own CSV and re-run prediction with real data
10. **Dark Mode** → toggle the theme button in the top bar

---

## 🌍 Environment Variables

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/resilientai
NODE_ENV=development
```

> MongoDB is optional — the app runs fully in mock/in-memory mode without it.

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, Chart.js, Axios |
| Backend | Node.js, Express, WebSocket (ws) |
| Database | MongoDB + Mongoose (optional) |
| ML | Python, scikit-learn, pandas, numpy |
| Algorithm | Dijkstra's shortest path |
| Real-time | WebSocket |
