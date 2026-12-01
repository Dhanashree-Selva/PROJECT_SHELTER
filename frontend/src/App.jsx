import React, { useState, useEffect } from 'react';
import TopNav from './components/TopNav';
import Sidebar from './components/Sidebar';
import DashboardView from './views/DashboardView';
import DemandPredictionView from './views/DemandPredictionView';
import RoadAnalysisView from './views/RoadAnalysisView';
import ResourceAllocationView from './views/ResourceAllocationView';
import ReliefPlanningView from './views/ReliefPlanningView';
import ReportsView from './views/ReportsView';
import { checkBackendHealth } from './api/client';
import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedArea, setSelectedArea] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    // Wake Render backend early on app load if hosted
    checkBackendHealth().catch(() => {});
  }, []);

  const handleSimulateRefresh = () => {
    setIsSimulating(true);
    setRefreshTrigger((prev) => prev + 1);
    setTimeout(() => {
      setIsSimulating(false);
    }, 900);
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView 
            selectedArea={selectedArea}
            setSelectedArea={setSelectedArea}
            refreshTrigger={refreshTrigger}
          />
        );
      case 'demand-prediction':
        return <DemandPredictionView />;
      case 'road-analysis':
        return <RoadAnalysisView />;
      case 'resource-allocation':
        return <ResourceAllocationView />;
      case 'relief-planning':
        return <ReliefPlanningView />;
      case 'reports':
        return <ReportsView />;
      default:
        return (
          <DashboardView 
            selectedArea={selectedArea}
            setSelectedArea={setSelectedArea}
            refreshTrigger={refreshTrigger}
          />
        );
    }
  };

  return (
    <div className="app-container">
      {/* Left Navigation Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      {/* Main Content Area */}
      <div className="main-wrapper">
        {/* Top Navigation Bar */}
        <TopNav 
          activeTab={activeTab}
          onSimulateRefresh={handleSimulateRefresh}
          isSimulating={isSimulating}
        />

        {/* Dynamic Page Content */}
        <main className="content-area">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
}
