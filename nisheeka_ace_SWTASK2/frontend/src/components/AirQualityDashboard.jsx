import React, { useState, useEffect } from "react";
import ReactECharts from "echarts-for-react";
import axios from "axios";
import "./AirQualityDashboard.css";

const AirQualityDashboard = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAirQualityData();
  }, []);

  const fetchAirQualityData = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log("Fetching air quality data from API...");
      const response = await axios.get("http://localhost:8000/air-quality/", {
        params: {
          skip: 0,
          limit: 100,
        },
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        timeout: 10000,
      });

      console.log("Response status:", response.status);
      console.log("API Response:", response.data);
      console.log("First item structure:", response.data[0]);
      setData(response.data);
    } catch (err) {
      console.error("Fetch error:", err);

      let errorMessage = "Failed to fetch data";
      if (err.code === "ECONNABORTED") {
        errorMessage = "Request timeout - API server may be slow";
      } else if (err.code === "ERR_NETWORK") {
        errorMessage = "Network error - Cannot connect to API server";
      } else if (err.response) {
        errorMessage = `API error: ${err.response.status} - ${err.response.statusText}`;
      } else {
        errorMessage = `Connection error: ${err.message}`;
      }

      setError(`${errorMessage}. Please ensure the API server is running on http://localhost:8000`);

      // Fallback to mock data for development
      const mockData = [
        {
          node_id: "AQ-ND-001",
          pm25: 45.2,
          pm10: 68.5,
          co2: 410.3,
          temperature: 25.1,
          humidity: 65.2,
        },
        {
          node_id: "AQ-ND-002",
          pm25: 52.8,
          pm10: 75.1,
          co2: 425.7,
          temperature: 26.3,
          humidity: 62.8,
        },
        {
          node_id: "AQ-ND-003",
          pm25: 38.6,
          pm10: 58.9,
          co2: 395.2,
          temperature: 24.7,
          humidity: 68.5,
        },
        {
          node_id: "AQ-ND-004",
          pm25: 65.4,
          pm10: 92.3,
          co2: 450.1,
          temperature: 27.4,
          humidity: 58.9,
        },
        {
          node_id: "AQ-ND-005",
          pm25: 41.7,
          pm10: 63.2,
          co2: 405.8,
          temperature: 25.8,
          humidity: 66.1,
        },
      ];
      console.log("Using fallback data:", mockData);
      setData(mockData);
    } finally {
      setLoading(false);
    }
  };

  // PM2.5 Bar Chart Configuration
  const getPM25ChartOption = () => {
    console.log("Creating PM2.5 chart with data:", data);
    console.log("Data length:", data.length);

    if (!data || data.length === 0) {
      return {
        title: {
          text: "No PM2.5 Data Available",
          left: "center",
        },
      };
    }

    // Check what fields are actually available
    console.log("Available fields in first item:", Object.keys(data[0] || {}));

    return {
      title: {
        text: "PM2.5 Levels by Node",
        left: "center",
      },
      tooltip: {
        trigger: "axis",
        formatter: "{b}: {c} μg/m³",
      },
      xAxis: {
        type: "category",
        data: data.map((item) => item.node_id || "Unknown"),
        axisLabel: {
          rotate: 45,
        },
      },
      yAxis: {
        type: "value",
        name: "PM2.5 (μg/m³)",
      },
      series: [
        {
          data: data.map((item) => ({
            value: item.pm25 || item.pm2_5 || 0, // Try different field names
            itemStyle: {
              color: (item.pm25 || item.pm2_5 || 0) > 55 ? "#ff6b6b" : (item.pm25 || item.pm2_5 || 0) > 35 ? "#ffa726" : "#4caf50",
            },
          })),
          type: "bar",
        },
      ],
    };
  };

  // CO2 Line Chart Configuration
  const getCO2ChartOption = () => ({
    title: {
      text: "CO2 Levels Across Nodes",
      left: "center",
    },
    tooltip: {
      trigger: "axis",
      formatter: "{b}: {c} ppm",
    },
    xAxis: {
      type: "category",
      data: data.map((item) => item.node_id || "Unknown"),
      axisLabel: {
        rotate: 45,
      },
    },
    yAxis: {
      type: "value",
      name: "CO2 (ppm)",
    },
    series: [
      {
        data: data.map((item) => item.co2 || 0),
        type: "line",
        smooth: true,
        itemStyle: {
          color: "#2196f3",
        },
        markLine: {
          data: [
            { yAxis: 400, name: "Normal CO2" },
            { yAxis: 1000, name: "High CO2" },
          ],
        },
      },
    ],
  });

  // PM10 vs Humidity Dual Axis Chart
  const getPM10HumidityChartOption = () => ({
    title: {
      text: "PM10 vs Humidity",
      left: "center",
    },
    tooltip: {
      trigger: "axis",
    },
    legend: {
      data: ["PM10", "Humidity"],
      top: 30,
    },
    xAxis: {
      type: "category",
      data: data.map((item) => item.node_id || "Unknown"),
      axisLabel: {
        rotate: 45,
      },
    },
    yAxis: [
      {
        type: "value",
        name: "PM10 (μg/m³)",
        position: "left",
      },
      {
        type: "value",
        name: "Humidity (%)",
        position: "right",
      },
    ],
    series: [
      {
        name: "PM10",
        type: "bar",
        data: data.map((item) => item.pm10 || 0),
        itemStyle: {
          color: "#ff9800",
        },
      },
      {
        name: "Humidity",
        type: "line",
        yAxisIndex: 1,
        data: data.map((item) => item.humidity || 0),
        itemStyle: {
          color: "#00bcd4",
        },
      },
    ],
  });

  // Radar Chart for Overall Air Quality
  const getRadarChartOption = () => {
    const normalizeData = (value, min, max) => ((value - min) / (max - min)) * 100;

    return {
      title: {
        text: "Air Quality Overview (Normalized)",
        left: "center",
      },
      tooltip: {},
      radar: {
        indicator: [
          { name: "PM2.5", max: 100 },
          { name: "PM10", max: 100 },
          { name: "CO2", max: 100 },
          { name: "Temperature", max: 100 },
          { name: "Humidity", max: 100 },
        ],
      },
      series: [
        {
          name: "Air Quality",
          type: "radar",
          data: data.slice(0, 3).map((item) => ({
            value: [
              normalizeData(item.pm25 || item.pm2_5 || 0, 0, 100),
              normalizeData(item.pm10 || 0, 0, 150),
              normalizeData(item.co2 || 0, 300, 500),
              normalizeData(item.temperature || 0, 20, 35),
              normalizeData(item.humidity || 0, 40, 80),
            ],
            name: item.node_id || "Unknown",
          })),
        },
      ],
    };
  };

  if (loading) return <div className="loading">Loading air quality data...</div>;

  console.log("Rendering dashboard with data:", data);

  return (
    <div className="dashboard">
      {error && (
        <div className="error-banner" style={{ background: "#ffe6e6", padding: "10px", margin: "10px 0", borderRadius: "4px" }}>
          <p style={{ color: "#d32f2f", margin: 0 }}>⚠️ Using fallback data: {error}</p>
        </div>
      )}

      <div className="chart-grid">
        <div className="chart-container">
          <ReactECharts option={getPM25ChartOption()} style={{ height: "300px" }} />
        </div>

        <div className="chart-container">
          <ReactECharts option={getCO2ChartOption()} style={{ height: "300px" }} />
        </div>

        <div className="chart-container">
          <ReactECharts option={getPM10HumidityChartOption()} style={{ height: "300px" }} />
        </div>

        <div className="chart-container">
          <ReactECharts option={getRadarChartOption()} style={{ height: "300px" }} />
        </div>
      </div>
    </div>
  );
};

export default AirQualityDashboard;
