# Plate2Purpose | AI-Powered Food Waste Exchange

Plate2Purpose is an intelligent, high-performance web platform designed to combat food insecurity by seamlessly connecting food surplus donors (hotels, restaurants, event venues) with local NGOs. By utilizing AI-based natural language processing, the platform eliminates the friction of traditional data entry, making food donation as simple as sending a chat message.

## 🚀 Key Features

* **AI-Powered Reporting:** Donors describe their surplus food in natural language; our AI agent automatically extracts details like food type, quantity, and pickup times.
* **Live Logistics & Routing:** Integrated interactive maps (Leaflet.js) display real-time donor-to-NGO matching and route visualization.
* **Intelligent Agent Chat:** A dual-mode chatbot (Floating Widget & Full-Screen Tab) that provides food safety guidelines, routing info, and handles donation logging.
* **Real-time Analytics:** Professional-grade dashboards featuring donation trends, food distribution metrics, and carbon offset tracking using Chart.js.
* **Dynamic UX:** A unified, responsive interface featuring seamless light/dark mode toggling and a gamified profile completion system.

## 🏗️ Technical Architecture

Plate2Purpose is built as a high-performance **Single Page Application (SPA)** with a decoupled backend for fast, reliable data processing.

* **Frontend:** Vanilla JavaScript (ES6+), HTML5, CSS3 (Flexbox/CSS Variables).
* **Backend:** Node.js with Express.js API.
* **Mapping:** Leaflet.js with OpenStreetMap (CARTO tiles).
* **Visualization:** Chart.js for interactive dashboard insights.
* **Communication:** REST API endpoints (`/api/report`, `/api/sync`) for processing donations and dashboard data.

## 📂 Project Structure

```text
/
├── public/              # Frontend assets
│   ├── app.js           # Main application logic & intent routing
│   ├── style.css        # Responsive, theme-aware CSS
│   └── index.html       # Single-page application structure
├── server.js            # Node.js backend & AI data extraction logic
├── package.json         # Project dependencies
└── README.md