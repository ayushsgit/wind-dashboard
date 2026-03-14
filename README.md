# Wind Power Forecast Monitor

An interactive dashboard for monitoring UK national wind power generation forecasts vs actual generation, with forecast error analysis.

## 🚀 Live Demo

**App URL:** [https://wind-dashboard-one.vercel.app/](https://wind-dashboard-one.vercel.app/)

## 📁 Project Structure

```
REint-task-wellfound/
├── app/                          # Next.js web application
│   ├── src/
│   │   ├── app/
│   │   │   ├── api/
│   │   │   │   ├── actuals/route.js    # API proxy for FUELHH (actual wind generation)
│   │   │   │   └── forecasts/route.js  # API proxy for WINDFOR (wind forecasts)
│   │   │   ├── globals.css             # App styling (dark theme)
│   │   │   ├── layout.js              # Root layout with SEO
│   │   │   └── page.js               # Main dashboard page
│   │   └── components/
│   │       ├── ForecastChart.js        # Chart.js line chart component
│   │       └── Controls.js            # Date pickers + forecast horizon slider
│   ├── package.json
│   └── next.config.mjs
├── notebooks/
│   ├── forecast_error_analysis.ipynb   # Forecast error analysis
│   └── wind_reliability_analysis.ipynb # Wind reliability & MW recommendation
├── sample-UI.png                       # Reference UI design
├── task.txt                            # Original task description
└── README.md                           # This file
```

## 🛠 How to Start the Application

### Prerequisites
- Node.js 18+ and npm

### Setup
```bash
cd app
npm install
npm run dev
```

The app will be available at `http://localhost:3000`

### Production Build
```bash
npm run build
npm start
```

## 📊 Features

- **Interactive Time Range:** Select start and end times via calendar widgets
- **Forecast Horizon Slider:** Adjust from 0-48 hours to see how forecast accuracy changes
- **Real-time Data:** Fetches from Elexon BMRS API (FUELHH for actuals, WINDFOR for forecasts)
- **Responsive Design:** Works on both desktop and mobile
- **Forecast Logic:** For each target time T, shows the latest forecast published before T minus the configured horizon

## 📈 Data Sources

- **Actual Generation:** [FUELHH Dataset](https://bmrs.elexon.co.uk/api-documentation/endpoint/datasets/FUELHH/stream) — filtered for `fuelType: "WIND"`
- **Forecasts:** [WINDFOR Dataset](https://bmrs.elexon.co.uk/api-documentation/endpoint/datasets/WINDFOR/stream)
- **Time Period:** January 2024
- **Forecast Horizon Range:** 0–48 hours

## 🤖 AI Tools Used

This project was built with assistance from Claude (via Antigravity coding assistant) for:
- Code generation and architecture decisions
- Component implementation
- CSS styling
- Analysis notebook structure

All code was reviewed and validated by a human developer.
