import React, { useState } from 'react';
import WaterQualityDashboard from '../src/components/WaterQualityDashboard';
import AirQualityDashboard from '../src/components/AirQualityDashboard';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('water');

  const getDashboardTitle = () => {
    return activeTab === 'water' ? 'Water Quality Dashboard' : 'Air Quality Dashboard';
  };

  return (
    <div className="App">
      <nav className="navigation">
        <div className="nav-section">
          {/* <span className="system-label">IoT Monitoring System</span> */}
        </div>
        <div className="nav-section center">
          <h1 className="dashboard-title">{getDashboardTitle()}</h1>
        </div>
        <div className="nav-section">
          <div className="nav-buttons">
            <button 
              className={`nav-btn ${activeTab === 'water' ? 'active' : ''}`}
              onClick={() => setActiveTab('water')}
            >
              Water Quality
            </button>
            <button 
              className={`nav-btn ${activeTab === 'air' ? 'active' : ''}`}
              onClick={() => setActiveTab('air')}
            >
              Air Quality
            </button>
          </div>
        </div>
      </nav>
      
      <main>
        {activeTab === 'water' ? <WaterQualityDashboard /> : <AirQualityDashboard />}
      </main>
    </div>
  );
}

export default App;