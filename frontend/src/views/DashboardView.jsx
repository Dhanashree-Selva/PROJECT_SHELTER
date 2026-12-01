import React, { useState, useEffect } from 'react';
import MetricCard from '../components/MetricCard';
import AffectedAreasTable from '../components/AffectedAreasTable';
import ResourceDistributionChart from '../components/ResourceDistributionChart';
import DeliveryStatusList from '../components/DeliveryStatusList';
import PriorityLocations from '../components/PriorityLocations';
import SupplyInventory from '../components/SupplyInventory';
import RecentUpdatesFeed from '../components/RecentUpdatesFeed';
import AreaDetailsModal from '../components/AreaDetailsModal';
import { OVERVIEW_METRICS, DISASTER_EVENT } from '../data/mockData';
import { fetchCurrentDisaster, fetchOverviewMetrics } from '../api/client';
import './DashboardView.css';

export default function DashboardView({ selectedArea, setSelectedArea, refreshTrigger = 0 }) {
  const [metrics, setMetrics] = useState(OVERVIEW_METRICS);
  const [disaster, setDisaster] = useState(DISASTER_EVENT);

  useEffect(() => {
    let active = true;
    Promise.all([fetchCurrentDisaster(), fetchOverviewMetrics()])
      .then(([disasterRes, metricsRes]) => {
        if (!active) return;
        if (disasterRes) {
          setDisaster({
            ...DISASTER_EVENT,
            name: disasterRes.name,
            category: disasterRes.category,
            status: disasterRes.status,
            alertLevel: disasterRes.alert_level,
            landfallETA: disasterRes.landfall_eta,
            windSpeed: disasterRes.wind_speed,
            rainfallPredicted: disasterRes.rainfall_predicted,
            surgeHeight: disasterRes.surge_height,
            activeZones: disasterRes.active_zones,
            evacuationProgress: disasterRes.evacuation_progress_pct,
          });
        }
        if (metricsRes) {
          setMetrics({
            affectedPopulation: {
              ...metricsRes.affected_population,
              highRiskPct: metricsRes.affected_population.high_risk_pct,
            },
            waterRequired: {
              ...metricsRes.water_required,
              fulfilledPct: metricsRes.water_required.fulfilled_pct,
            },
            foodRequired: {
              ...metricsRes.food_required,
              fulfilledPct: metricsRes.food_required.fulfilled_pct,
            },
            medicinesRequired: {
              ...metricsRes.medicines_required,
              fulfilledPct: metricsRes.medicines_required.fulfilled_pct,
            },
            otherSupplies: {
              ...metricsRes.other_supplies,
              fulfilledPct: metricsRes.other_supplies.fulfilled_pct,
            },
          });
        }
      })
      .catch(() => {
        // Fallback smoothly to local dataset if backend is sleeping or offline
      });

    return () => {
      active = false;
    };
  }, [refreshTrigger]);

  return (
    <div className="dashboard-view-container">
      {/* Top Banner: Emergency Pre-Impact Alert Status */}
      <div className="crisis-hero-banner">
        <div className="hero-banner-content">
          <div className="hero-badge-wrap">
            <span className="hero-pulse-dot"></span>
            <span className="hero-live-text">PRE-DISASTER EARLY DISPATCH ENGINE</span>
          </div>
          <h2 className="hero-event-heading">
            {disaster.name} • {disaster.category}
          </h2>
          <p className="hero-desc">
            Autonomous predictive logistics calculating civilian demand across coastal sectors <strong>before landfall</strong>. Prioritize resource dispatch to cut-off vulnerable nodes.
          </p>
        </div>

        <div className="hero-meta-stats">
          <div className="hero-stat-box">
            <span className="hero-stat-label">Landfall ETA</span>
            <span className="hero-stat-val text-orange mono-val">{disaster.landfallETA}</span>
          </div>
          <div className="hero-stat-box">
            <span className="hero-stat-label">Predicted Rainfall</span>
            <span className="hero-stat-val text-cyan mono-val">{disaster.rainfallPredicted}</span>
          </div>
          <div className="hero-stat-box">
            <span className="hero-stat-label">Peak Wind Speed</span>
            <span className="hero-stat-val text-white mono-val">{disaster.windSpeed}</span>
          </div>
          <div className="hero-stat-box">
            <span className="hero-stat-label">Storm Surge Est.</span>
            <span className="hero-stat-val text-red mono-val">{disaster.surgeHeight}</span>
          </div>
        </div>
      </div>

      {/* 5 Overview Metric Cards */}
      <div className="overview-cards-row">
        <MetricCard type="affectedPopulation" data={metrics.affectedPopulation} />
        <MetricCard type="waterRequired" data={metrics.waterRequired} />
        <MetricCard type="foodRequired" data={metrics.foodRequired} />
        <MetricCard type="medicinesRequired" data={metrics.medicinesRequired} />
        <MetricCard type="otherSupplies" data={metrics.otherSupplies} />
      </div>

      {/* Priority Locations (AI Vulnerability Ranking) */}
      <div className="dashboard-section-block">
        <PriorityLocations />
      </div>

      {/* Main Grid: Affected Areas Table + Resource Distribution Chart */}
      <div className="dashboard-two-col-grid">
        <div className="grid-main-col">
          <AffectedAreasTable onSelectArea={setSelectedArea} />
        </div>
        <div className="grid-side-col">
          <ResourceDistributionChart />
        </div>
      </div>

      {/* Grid: Delivery Convoys Telemetry + Live Updates Feed */}
      <div className="dashboard-two-col-grid">
        <div className="grid-main-col">
          <DeliveryStatusList />
        </div>
        <div className="grid-side-col">
          <RecentUpdatesFeed />
        </div>
      </div>

      {/* Supply Inventory Section */}
      <div className="dashboard-section-block">
        <SupplyInventory />
      </div>

      {/* Area Details Modal */}
      {selectedArea && (
        <AreaDetailsModal area={selectedArea} onClose={() => setSelectedArea(null)} />
      )}
    </div>
  );
}
