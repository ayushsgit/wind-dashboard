"use client";

import { useState, useEffect, useCallback } from "react";
import ForecastChart from "../components/ForecastChart";
import Controls from "../components/Controls";

// Apply forecast horizon filter:
// For each target time T, find the latest forecast where publishTime <= T - horizon
function applyHorizonFilter(forecasts, horizonHours) {
  if (!forecasts || forecasts.length === 0) return [];

  // Group forecasts by startTime (target time)
  const byTarget = {};
  forecasts.forEach((f) => {
    if (!byTarget[f.startTime]) byTarget[f.startTime] = [];
    byTarget[f.startTime].push(f);
  });

  const result = [];
  Object.keys(byTarget).forEach((targetTime) => {
    const targetDate = new Date(targetTime);
    const cutoff = new Date(targetDate.getTime() - horizonHours * 60 * 60 * 1000);

    // Find the latest forecast published before the cutoff
    const candidates = byTarget[targetTime]
      .filter((f) => new Date(f.publishTime) <= cutoff)
      .sort((a, b) => new Date(b.publishTime) - new Date(a.publishTime));

    if (candidates.length > 0) {
      result.push({
        startTime: targetTime,
        generation: candidates[0].generation,
        publishTime: candidates[0].publishTime,
      });
    }
    // If no forecast exists before the cutoff, skip this target time
  });

  return result.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
}

export default function Home() {
  const [startTime, setStartTime] = useState(new Date("2024-01-05T00:00:00Z"));
  const [endTime, setEndTime] = useState(new Date("2024-01-06T00:00:00Z"));
  const [forecastHorizon, setForecastHorizon] = useState(4);
  const [actualData, setActualData] = useState([]);
  const [forecastData, setForecastData] = useState([]);
  const [rawForecasts, setRawForecasts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const from = startTime.toISOString();
      const to = endTime.toISOString();

      const [actualsRes, forecastsRes] = await Promise.all([
        fetch(`/api/actuals?from=${from}&to=${to}`),
        fetch(`/api/forecasts?from=${from}&to=${to}`),
      ]);

      if (!actualsRes.ok || !forecastsRes.ok) {
        throw new Error("Failed to fetch data");
      }

      const actuals = await actualsRes.json();
      const forecasts = await forecastsRes.json();

      setActualData(actuals);
      setRawForecasts(forecasts);
      setForecastData(applyHorizonFilter(forecasts, forecastHorizon));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [startTime, endTime, forecastHorizon]);

  // Fetch data when time range changes
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Re-filter forecasts when horizon changes (no refetch needed)
  useEffect(() => {
    if (rawForecasts.length > 0) {
      setForecastData(applyHorizonFilter(rawForecasts, forecastHorizon));
    }
  }, [forecastHorizon, rawForecasts]);

  return (
    <main className="main">
      <header className="header">
        <div className="header-content">
          <div className="logo-area">
            <div className="logo-icon">⚡</div>
            <div>
              <h1 className="title">Wind Power Forecast Monitor</h1>
              <p className="subtitle">UK National Wind Generation — January 2024</p>
            </div>
          </div>
          <div className="header-badge">
            <span className="badge-dot"></span>
            BMRS Live Data
          </div>
        </div>
      </header>

      <section className="dashboard">
        <div className="card controls-card">
          <Controls
            startTime={startTime}
            endTime={endTime}
            forecastHorizon={forecastHorizon}
            onStartTimeChange={setStartTime}
            onEndTimeChange={setEndTime}
            onHorizonChange={setForecastHorizon}
          />
        </div>

        <div className="card chart-card">
          {error ? (
            <div className="chart-loading">
              <p className="error-text">⚠ {error}</p>
              <button onClick={fetchData} className="retry-btn">
                Retry
              </button>
            </div>
          ) : (
            <ForecastChart
              actualData={actualData}
              forecastData={forecastData}
              loading={loading}
            />
          )}
        </div>

        <div className="stats-row">
          <div className="card stat-card">
            <div className="stat-icon actual-icon">📊</div>
            <div className="stat-info">
              <span className="stat-label">Actual Data Points</span>
              <span className="stat-value">{actualData.length}</span>
            </div>
          </div>
          <div className="card stat-card">
            <div className="stat-icon forecast-icon">🔮</div>
            <div className="stat-info">
              <span className="stat-label">Forecast Points</span>
              <span className="stat-value">{forecastData.length}</span>
            </div>
          </div>
          <div className="card stat-card">
            <div className="stat-icon horizon-icon">⏱</div>
            <div className="stat-info">
              <span className="stat-label">Forecast Horizon</span>
              <span className="stat-value">{forecastHorizon}h</span>
            </div>
          </div>
          <div className="card stat-card">
            <div className="stat-icon peak-icon">⚡</div>
            <div className="stat-info">
              <span className="stat-label">Peak Generation</span>
              <span className="stat-value">
                {actualData.length > 0
                  ? Math.max(...actualData.map((d) => d.generation)).toLocaleString() + " MW"
                  : "—"}
              </span>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <p>
          Data source:{" "}
          <a href="https://bmrs.elexon.co.uk" target="_blank" rel="noopener noreferrer">
            Elexon BMRS
          </a>{" "}
          · Built with Next.js & Chart.js · Ayush Shrotriya
        </p>
      </footer>
    </main>
  );
}
