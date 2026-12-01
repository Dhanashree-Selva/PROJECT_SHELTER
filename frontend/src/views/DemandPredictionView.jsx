import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Cpu, 
  CloudRain, 
  Layers
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer
} from 'recharts';
import { ML_FEATURE_IMPORTANCE, TIMELINE_PREDICTION_CHART, AFFECTED_AREAS } from '../data/mockData';
import { predictDemand } from '../api/client';
import './DemandPredictionView.css';

export default function DemandPredictionView() {
  const [rainfallMultiplier, setRainfallMultiplier] = useState(1.2);
  const [mlResult, setMlResult] = useState(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      predictDemand({
        disaster_type: 'Cyclone',
        severity: rainfallMultiplier >= 1.3 ? 'Critical' : 'High',
        affected_population: 148250,
        rainfall_intensity_mm: Math.round(320 * rainfallMultiplier),
        forecast_duration_hours: 72.0,
        coastal_proximity_km: 8.5,
        terrain_elevation_m: 12.0,
        available_inventory: {
          water_liters: 312000,
          food_rations: 64800,
          medicine_kits: 12300,
        },
      })
        .then((res) => {
          if (active && res) setMlResult(res);
        })
        .catch(() => {});
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [rainfallMultiplier]);

  // Dynamic simulation based on rainfall slider
  const simulatedData = TIMELINE_PREDICTION_CHART.map(pt => ({
    ...pt,
    simulatedDemandWater: Math.round(pt.waterDeficit * rainfallMultiplier),
    simulatedFood: Math.round(pt.foodDeficit * (1 + (rainfallMultiplier - 1) * 0.7))
  }));

  const r2Display = mlResult?.model_metadata?.evaluation_metrics?.r2_score
    ? `${(mlResult.model_metadata.evaluation_metrics.r2_score * 100).toFixed(1)}% R² (Synthetic)`
    : '97.9% R² (Synthetic)';

  const sectorRows = mlResult?.sector_demands?.length
    ? mlResult.sector_demands.map((s, idx) => ({
        id: s.sector_id,
        priorityRank: idx + 1,
        name: s.sector_name,
        population: s.population,
        floodRiskProbability: AFFECTED_AREAS[idx]?.floodRiskProbability ?? 70,
        water: s.water_required_liters,
        food: s.food_required_rations,
        meds: s.medicine_kits_required,
        urgency: s.urgency_priority,
      }))
    : AFFECTED_AREAS.map((sec) => ({
        id: sec.id,
        priorityRank: sec.priorityRank,
        name: sec.name,
        population: sec.population,
        floodRiskProbability: sec.floodRiskProbability,
        water: Math.round(sec.predictedDemand.water * rainfallMultiplier),
        food: Math.round(sec.predictedDemand.food * (1 + (rainfallMultiplier - 1) * 0.7)),
        meds: sec.predictedDemand.meds,
        urgency: sec.priorityRank <= 2 ? 'Stage Amphibious Water Convoy' : 'Pre-position Warehouse Stock',
      }));

  return (
    <div className="demand-prediction-view">
      {/* View Header */}
      <div className="view-page-header">
        <div>
          <div className="view-tag-row">
            <span className="badge badge-info">MACHINE LEARNING INFERENCE ENGINE</span>
            <span className="model-version mono-val">RANDOM FOREST REGRESSOR (SCIKIT-LEARN)</span>
          </div>
          <h2 className="view-page-title">Pre-Disaster Demand Prediction</h2>
          <p className="view-page-desc">
            Forecasting civilian humanitarian demand curves <strong>12 to 24 hours prior to landfall</strong> based on elevation models, rainfall telemetry, and census vulnerability.
          </p>
        </div>

        <div className="model-accuracy-badge">
          <Cpu size={20} className="text-cyan" />
          <div>
            <span className="acc-label">Model Test Score</span>
            <span className="acc-val mono-val text-green">{r2Display}</span>
          </div>
        </div>
      </div>

      {/* Simulator Controls Strip */}
      <div className="card-panel simulator-controls-strip">
        <div className="sim-control-item">
          <div className="sim-label-wrap">
            <CloudRain size={16} className="text-cyan" />
            <span className="sim-title">Rainfall Surge Scenario:</span>
            <span className="sim-value-pill mono-val">{(rainfallMultiplier * 100).toFixed(0)}% ({(320 * rainfallMultiplier).toFixed(0)} mm)</span>
          </div>
          <input 
            type="range" 
            min="0.8" 
            max="2.0" 
            step="0.1" 
            value={rainfallMultiplier}
            onChange={(e) => setRainfallMultiplier(parseFloat(e.target.value))}
            className="sim-slider"
          />
          <div className="slider-ticks">
            <span>-20% Baseline</span>
            <span>Current Forecast (320mm)</span>
            <span>+100% Catastrophic Inundation</span>
          </div>
        </div>

        <div className="sim-status-item">
          <span className="sim-meta-title">
            {mlResult ? 'AI Predicted Displaced:' : 'Confidence Interval:'}
          </span>
          <span className="sim-meta-val text-white mono-val">
            {mlResult
              ? `${mlResult.predicted_displaced_population.toLocaleString()} civilians (${mlResult.displacement_rate_pct}%)`
              : '95% (±4.2% error bound)'}
          </span>
          <span className="sim-meta-sub">
            {mlResult
              ? `MAE: ${mlResult.model_metadata.evaluation_metrics.mae.toLocaleString()} | RMSE: ${mlResult.model_metadata.evaluation_metrics.rmse.toLocaleString()}`
              : 'Trained on 2,500 Synthetic Disaster Scenarios'}
          </span>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="prediction-grid-row">
        {/* Left: Projected Demand Curve Chart */}
        <div className="card-panel prediction-chart-panel">
          <div className="card-panel-header">
            <div className="card-title-group">
              <TrendingUp size={18} className="text-cyan" />
              <div>
                <h3 className="card-title">Projected Water & Food Deficit Timeline</h3>
                <span className="card-subtitle">Simulation adjusting in real-time as rainfall scenario changes</span>
              </div>
            </div>
            <span className="badge badge-warning">Simulated Curve</span>
          </div>

          <div style={{ width: '100%', height: 340 }}>
            <ResponsiveContainer>
              <LineChart data={simulatedData} margin={{ top: 15, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.06)" />
                <XAxis dataKey="time" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#0F172A', border: '1px solid #00D2FF', borderRadius: '6px' }}
                  labelStyle={{ color: '#FFF', fontWeight: 'bold' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Line 
                  type="monotone" 
                  dataKey="predictedDisplaced" 
                  name="Projected Displaced (Count)" 
                  stroke="#38BDF8" 
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="simulatedDemandWater" 
                  name="Predicted Water Gap (Liters)" 
                  stroke="#00D2FF" 
                  strokeWidth={2}
                  strokeDasharray="4 2"
                  dot={{ r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="simulatedFood" 
                  name="Predicted Food Gap (Rations)" 
                  stroke="#FF6B00" 
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Feature Importance Bar Chart */}
        <div className="card-panel feature-weights-panel">
          <div className="card-panel-header">
            <div className="card-title-group">
              <Cpu size={18} className="text-orange" />
              <div>
                <h3 className="card-title">Predictive Feature Importance</h3>
                <span className="card-subtitle">Key variables driving model predictions</span>
              </div>
            </div>
          </div>

          <div className="features-list">
            {ML_FEATURE_IMPORTANCE.map((feat, idx) => (
              <div key={idx} className="feature-item">
                <div className="feat-header">
                  <span className="feat-name">{feat.feature}</span>
                  <span className="feat-weight mono-val text-cyan">{feat.weight}%</span>
                </div>
                <div className="feat-track">
                  <div 
                    className="feat-fill"
                    style={{ width: `${feat.weight * 2.5}%` }}
                  ></div>
                </div>
                <span className="feat-desc">{feat.description}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sector Deep Dive Matrix */}
      <div className="card-panel sector-prediction-matrix">
        <div className="card-panel-header">
          <div className="card-title-group">
            <Layers size={18} className="text-green" />
            <div>
              <h3 className="card-title">Sector-by-Sector Predictive Demand Matrix</h3>
              <span className="card-subtitle">Pre-disaster requirement estimates for early mobilization</span>
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Sector</th>
                <th>Vulnerable Population</th>
                <th>Flood Risk</th>
                <th>Predicted Water Need</th>
                <th>Predicted Food Need</th>
                <th>Predicted Medical Need</th>
                <th>Optimal Dispatch Window</th>
                <th>Early Action Rec</th>
              </tr>
            </thead>
            <tbody>
              {sectorRows.map((sec) => (
                <tr key={sec.id} className="table-row-hover">
                  <td>
                    <div className="sector-id-cell">
                      <span className="priority-rank">#{sec.priorityRank}</span>
                      <span className="sector-name">{sec.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="mono-val text-white">{sec.population.toLocaleString()}</span>
                  </td>
                  <td>
                    <span className={`mono-val ${sec.floodRiskProbability > 85 ? 'text-red' : 'text-orange'}`}>
                      {sec.floodRiskProbability}%
                    </span>
                  </td>
                  <td>
                    <span className="mono-val text-cyan">
                      {sec.water.toLocaleString()} L
                    </span>
                  </td>
                  <td>
                    <span className="mono-val text-orange">
                      {sec.food.toLocaleString()} Kits
                    </span>
                  </td>
                  <td>
                    <span className="mono-val text-green">{sec.meds} Trauma</span>
                  </td>
                  <td>
                    <span className="badge badge-info">Within next 3.5 hrs</span>
                  </td>
                  <td>
                    <span className="rec-text">{sec.urgency}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
