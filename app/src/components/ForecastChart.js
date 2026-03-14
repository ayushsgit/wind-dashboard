"use client";

import { Line } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    TimeScale,
    Filler,
} from "chart.js";
import "chartjs-adapter-date-fns";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    TimeScale,
    Filler
);

export default function ForecastChart({ actualData, forecastData, loading }) {
    if (loading) {
        return (
            <div className="chart-loading">
                <div className="spinner"></div>
                <p>Loading data from Elexon BMRS API...</p>
            </div>
        );
    }

    if (!actualData || actualData.length === 0) {
        return (
            <div className="chart-loading">
                <p>No data available for the selected range.</p>
            </div>
        );
    }

    const chartData = {
        datasets: [
            {
                label: "Actual Generation",
                data: actualData.map((d) => ({
                    x: new Date(d.startTime),
                    y: d.generation,
                })),
                borderColor: "#4A90D9",
                backgroundColor: "rgba(74, 144, 217, 0.08)",
                borderWidth: 2.5,
                pointRadius: 0,
                pointHoverRadius: 5,
                pointHoverBackgroundColor: "#4A90D9",
                tension: 0.3,
                fill: true,
                order: 1,
            },
            {
                label: "Forecasted Generation",
                data: forecastData.map((d) => ({
                    x: new Date(d.startTime),
                    y: d.generation,
                })),
                borderColor: "#2ECC71",
                backgroundColor: "rgba(46, 204, 113, 0.08)",
                borderWidth: 2.5,
                pointRadius: 0,
                pointHoverRadius: 5,
                pointHoverBackgroundColor: "#2ECC71",
                tension: 0.3,
                fill: true,
                order: 2,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: "index",
            intersect: false,
        },
        plugins: {
            legend: {
                display: true,
                position: "top",
                labels: {
                    color: "#b0bec5",
                    font: { size: 13, family: "'Inter', sans-serif", weight: 500 },
                    usePointStyle: true,
                    pointStyle: "circle",
                    padding: 20,
                },
            },
            tooltip: {
                backgroundColor: "rgba(20, 25, 35, 0.95)",
                titleColor: "#e0e6ed",
                bodyColor: "#b0bec5",
                borderColor: "rgba(255,255,255,0.1)",
                borderWidth: 1,
                padding: 14,
                cornerRadius: 10,
                titleFont: { size: 13, family: "'Inter', sans-serif" },
                bodyFont: { size: 12, family: "'Inter', sans-serif" },
                callbacks: {
                    title: (items) => {
                        const d = new Date(items[0].parsed.x);
                        return d.toLocaleString("en-GB", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                            timeZone: "UTC",
                        }) + " UTC";
                    },
                    label: (item) => {
                        return ` ${item.dataset.label}: ${item.parsed.y.toLocaleString()} MW`;
                    },
                },
            },
        },
        scales: {
            x: {
                type: "time",
                time: {
                    unit: "hour",
                    stepSize: 3,
                    displayFormats: {
                        hour: "HH:mm",
                    },
                    tooltipFormat: "dd/MM/yy HH:mm",
                },
                grid: {
                    color: "rgba(255, 255, 255, 0.04)",
                    drawBorder: false,
                },
                ticks: {
                    color: "#7a8a99",
                    font: { size: 11, family: "'Inter', sans-serif" },
                    maxRotation: 0,
                    autoSkip: true,
                    maxTicksLimit: 12,
                },
                title: {
                    display: true,
                    text: "Target Time End (UTC)",
                    color: "#8a9aab",
                    font: { size: 13, family: "'Inter', sans-serif", weight: 600 },
                    padding: { top: 10 },
                },
            },
            y: {
                grid: {
                    color: "rgba(255, 255, 255, 0.04)",
                    drawBorder: false,
                },
                ticks: {
                    color: "#7a8a99",
                    font: { size: 11, family: "'Inter', sans-serif" },
                    callback: (val) => {
                        if (val >= 1000) return (val / 1000).toFixed(0) + "k";
                        return val;
                    },
                },
                title: {
                    display: true,
                    text: "Power (MW)",
                    color: "#8a9aab",
                    font: { size: 13, family: "'Inter', sans-serif", weight: 600 },
                    padding: { bottom: 10 },
                },
            },
        },
    };

    return (
        <div className="chart-container">
            <Line data={chartData} options={options} />
        </div>
    );
}
