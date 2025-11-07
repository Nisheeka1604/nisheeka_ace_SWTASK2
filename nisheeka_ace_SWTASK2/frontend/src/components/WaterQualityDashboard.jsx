import React, { useState, useEffect } from "react";
import ReactECharts from "echarts-for-react";
import axios from "axios";
import "./WaterQualityDashboard.css";

const WaterQualityDashboard = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchWaterQualityData();
  }, []);

  const fetchWaterQualityData = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log("Fetching water quality data from API...");
      const response = await axios.get("http://localhost:8000/water-quality/", {
        params: {
          skip: 0,
          limit: 100,
        },
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        timeout: 10000, // 10 second timeout
      });

      console.log("Response status:", response.status);
      console.log("API Response:", response.data);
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
          node_id: "WQ-ND-001",
          tds: 320.5,
          turbidity: 1.2,
          ph: 7.3,
          temperature: 25.1,
        },
        {
          node_id: "WQ-ND-002",
          tds: 410.8,
          turbidity: 2.5,
          ph: 7.0,
          temperature: 26.3,
        },
        {
          node_id: "WQ-ND-003",
          tds: 285.6,
          turbidity: 1.8,
          ph: 7.5,
          temperature: 24.7,
        },
        {
          node_id: "WQ-ND-004",
          tds: 510.2,
          turbidity: 3.6,
          ph: 6.8,
          temperature: 27.4,
        },
        {
          node_id: "WQ-ND-005",
          tds: 365.9,
          turbidity: 2.1,
          ph: 7.2,
          temperature: 25.8,
        },
      ];
      console.log("Using fallback data:", mockData);
      setData(mockData);
    } finally {
      setLoading(false);
    }
  };

  // TDS Bar Chart Configuration
  const getTDSChartOption = () => {
    console.log("Creating TDS chart with data:", data);
    console.log("Data length:", data.length);

    if (!data || data.length === 0) {
      return {
        title: {
          text: "No TDS Data Available",
          left: "center",
        },
      };
    }

    return {
      title: {
        text: "Total Dissolved Solids (TDS) by Node",
        left: "center",
      },
      tooltip: {
        trigger: "axis",
        formatter: "{b}: {c} ppm",
      },
      xAxis: {
        type: "category",
        data: data.map((item) => item.node_id),
        axisLabel: {
          rotate: 45,
        },
      },
      yAxis: {
        type: "value",
        name: "TDS (ppm)",
      },
      series: [
        {
          data: data.map((item) => ({
            value: item.tds,
            itemStyle: {
              color: item.tds > 400 ? "#ff6b6b" : item.tds > 300 ? "#ffa726" : "#4caf50",
            },
          })),
          type: "bar",
        },
      ],
    };
  };

  // pH Line Chart Configuration
  const getPHChartOption = () => ({
    title: {
      text: "pH Levels Across Nodes",
      left: "center",
    },
    tooltip: {
      trigger: "axis",
      formatter: "{b}: pH {c}",
    },
    xAxis: {
      type: "category",
      data: data.map((item) => item.node_id),
      axisLabel: {
        rotate: 45,
      },
    },
    yAxis: {
      type: "value",
      name: "pH Level",
      min: 6,
      max: 8,
    },
    series: [
      {
        data: data.map((item) => item.ph),
        type: "line",
        smooth: true,
        itemStyle: {
          color: "#2196f3",
        },
        markLine: {
          data: [
            { yAxis: 6.5, name: "Min Safe pH" },
            { yAxis: 7.5, name: "Max Safe pH" },
          ],
        },
      },
    ],
  });

  // Turbidity and Temperature Dual Axis Chart
  const getTurbidityTempChartOption = () => ({
    title: {
      text: "Turbidity vs Temperature",
      left: "center",
    },
    tooltip: {
      trigger: "axis",
    },
    legend: {
      data: ["Turbidity", "Temperature"],
      top: 30,
    },
    xAxis: {
      type: "category",
      data: data.map((item) => item.node_id),
      axisLabel: {
        rotate: 45,
      },
    },
    yAxis: [
      {
        type: "value",
        name: "Turbidity (NTU)",
        position: "left",
      },
      {
        type: "value",
        name: "Temperature (°C)",
        position: "right",
      },
    ],
    series: [
      {
        name: "Turbidity",
        type: "bar",
        data: data.map((item) => item.turbidity),
        itemStyle: {
          color: "#ff9800",
        },
      },
      {
        name: "Temperature",
        type: "line",
        yAxisIndex: 1,
        data: data.map((item) => item.temperature),
        itemStyle: {
          color: "#e91e63",
        },
      },
    ],
  });

  // Radar Chart for Overall Water Quality
  const getRadarChartOption = () => {
    const normalizeData = (value, min, max) => ((value - min) / (max - min)) * 100;

    return {
      title: {
        text: "Water Quality Overview (Normalized)",
        left: "center",
      },
      tooltip: {},
      radar: {
        indicator: [
          { name: "TDS", max: 100 },
          { name: "Turbidity", max: 100 },
          { name: "pH", max: 100 },
          { name: "Temperature", max: 100 },
        ],
      },
      series: [
        {
          name: "Water Quality",
          type: "radar",
          data: data.slice(0, 3).map((item) => ({
            value: [normalizeData(item.tds, 200, 600), normalizeData(item.turbidity, 1, 4), normalizeData(item.ph, 6.5, 7.8), normalizeData(item.temperature, 24, 28)],
            name: item.node_id,
          })),
        },
      ],
    };
  };

  if (loading) return <div className="loading">Loading water quality data...</div>;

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
          <ReactECharts option={getTDSChartOption()} style={{ height: "300px" }} />
        </div>

        <div className="chart-container">
          <ReactECharts option={getPHChartOption()} style={{ height: "300px" }} />
        </div>

        <div className="chart-container">
          <ReactECharts option={getTurbidityTempChartOption()} style={{ height: "300px" }} />
        </div>

        <div className="chart-container">
          <ReactECharts option={getRadarChartOption()} style={{ height: "300px" }} />
        </div>
      </div>
    </div>
  );
};

export default WaterQualityDashboard;
