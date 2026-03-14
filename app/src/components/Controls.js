"use client";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function Controls({
    startTime,
    endTime,
    forecastHorizon,
    onStartTimeChange,
    onEndTimeChange,
    onHorizonChange,
}) {
    const minDate = new Date("2024-01-01T00:00:00Z");
    const maxDate = new Date("2024-01-31T23:59:59Z");

    return (
        <div className="controls">
            <div className="control-group">
                <label className="control-label">Start Time:</label>
                <DatePicker
                    selected={startTime}
                    onChange={onStartTimeChange}
                    showTimeSelect
                    dateFormat="dd/MM/yyyy HH:mm"
                    timeFormat="HH:mm"
                    timeIntervals={30}
                    minDate={minDate}
                    maxDate={maxDate}
                    openToDate={minDate}
                    className="date-input"
                    calendarClassName="dark-calendar"
                    popperClassName="dark-popper"
                />
            </div>

            <div className="control-group">
                <label className="control-label">End Time:</label>
                <DatePicker
                    selected={endTime}
                    onChange={onEndTimeChange}
                    showTimeSelect
                    dateFormat="dd/MM/yyyy HH:mm"
                    timeFormat="HH:mm"
                    timeIntervals={30}
                    minDate={minDate}
                    maxDate={maxDate}
                    openToDate={minDate}
                    className="date-input"
                    calendarClassName="dark-calendar"
                    popperClassName="dark-popper"
                />
            </div>

            <div className="control-group horizon-group">
                <label className="control-label">
                    Forecast Horizon: <span className="horizon-value">{forecastHorizon}h</span>
                </label>
                <div className="slider-wrapper">
                    <input
                        type="range"
                        min="0"
                        max="48"
                        step="1"
                        value={forecastHorizon}
                        onChange={(e) => onHorizonChange(Number(e.target.value))}
                        className="horizon-slider"
                    />
                    <div className="slider-labels">
                        <span>0h</span>
                        <span>12h</span>
                        <span>24h</span>
                        <span>36h</span>
                        <span>48h</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
