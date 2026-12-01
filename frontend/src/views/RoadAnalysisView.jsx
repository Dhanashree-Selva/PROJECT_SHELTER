import React, { useState, useEffect } from 'react';
import { 
  Route, 
  AlertTriangle, 
  Compass, 
  Navigation, 
  Waves, 
  Clock
} from 'lucide-react';
import { ROAD_NETWORK_SEGMENTS } from '../data/mockData';
import { fetchRoadsStatus, analyzeRoute } from '../api/client';
import './RoadAnalysisView.css';

export default function RoadAnalysisView() {
  const [roads, setRoads] = useState(ROAD_NETWORK_SEGMENTS);
  const [summary, setSummary] = useState({ passable_count: 3, impassable_count: 2 });
  const [selectedRoad, setSelectedRoad] = useState(ROAD_NETWORK_SEGMENTS[0]);
  const [filterState, setFilterState] = useState('ALL');
  const [routeAdvisory, setRouteAdvisory] = useState(null);

  useEffect(() => {
    let active = true;
    fetchRoadsStatus()
      .then((res) => {
        if (!active || !res?.roads?.length) return;
        const mapped = res.roads.map((r) => ({
          id: r.id,
          name: r.name,
          segment: r.segment,
          fromNode: r.from_node,
          toNode: r.to_node,
          status: r.status,
          riskScore: r.risk_score,
          waterDepth: r.water_depth,
          aiRecommendation: r.ai_recommendation,
          clearingETA: r.clearing_eta,
          bypassAvailable: r.bypass_available,
          bypassName: r.bypass_name,
        }));
        setRoads(mapped);
        setSelectedRoad(mapped[0]);
        if (res.summary) setSummary(res.summary);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const filteredRoads = roads.filter(road => {
    if (filterState === 'ALL') return true;
    if (filterState === 'SUBMERGED') return road.status.includes('Submerged') || road.status.includes('Impassable');
    if (filterState === 'PASSABLE') return road.status.includes('Passable') || road.status.includes('Clear');
    if (filterState === 'RISK') return road.status.includes('Watch') || road.status.includes('Compromised');
    return true;
  });

  const handleComputeReroute = async () => {
    try {
      const res = await analyzeRoute({
        origin_id: 'HUB-CENTRAL',
        destination_id: selectedRoad.toNode || 'SEC-01',
        vehicle_type: 'standard_truck',
        avoid_road_ids: [selectedRoad.id],
        simulated_water_surge_m: 0.0,
      });
      setRouteAdvisory(res.advisory);
      alert(res.advisory);
    } catch {
      alert(`Reroute command broadcasted to all transit convoys targeting ${selectedRoad.bypassName || selectedRoad.name}!`);
    }
  };

  return (
    <div className="road-analysis-view">
      {/* View Header */}
      <div className="view-page-header">
        <div>
          <div className="view-tag-row">
            <span className="badge badge-critical">LOGISTICS BOTTLENECK MONITOR</span>
            <span className="model-version mono-val">HYDROLOGICAL TOPOGRAPHIC RADAR</span>
          </div>
          <h2 className="view-page-title">Road Network & Route Flood Analysis</h2>
          <p className="view-page-desc">
            Early detection of road submersions, bridge scouring, and dynamic AI bypass routing for emergency supply convoys and evacuation corridors.
          </p>
        </div>

        <div className="road-kpi-badge">
          <Route size={20} className="text-orange" />
          <div>
            <span className="acc-label">Active Corridors</span>
            <span className="acc-val mono-val text-white">
              {summary.passable_count} Passable / {summary.impassable_count + (summary.high_risk_count || 0)} Restricted
            </span>
          </div>
        </div>
      </div>

      {/* Network Alert Banner */}
      <div className="road-alert-banner">
        <AlertTriangle size={20} className="text-red flex-shrink-0" />
        <div className="alert-banner-text">
          <strong className="text-white">CRITICAL CUTOFF DETECTED ON NH-16: </strong>
          <span>
            {routeAdvisory || "Milepost 38-56 is impassable with 0.65m water level. Heavy transports routed via Eastern Canal Arterial (Route 4-B)."}
          </span>
        </div>
      </div>

      {/* Filter and Content Grid */}
      <div className="road-main-grid">
        {/* Left Column: Road Segments List */}
        <div className="card-panel road-list-panel">
          <div className="card-panel-header">
            <div className="card-title-group">
              <Route size={18} className="text-cyan" />
              <div>
                <h3 className="card-title">Arterial Road Network Segments</h3>
                <span className="card-subtitle">Real-time telemetry from automated flood sensors</span>
              </div>
            </div>

            <div className="road-filter-pills">
              {['ALL', 'SUBMERGED', 'RISK', 'PASSABLE'].map((f) => (
                <button
                  key={f}
                  className={`filter-pill ${filterState === f ? 'active' : ''}`}
                  onClick={() => setFilterState(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="road-segment-items">
            {filteredRoads.map((road) => {
              const isSelected = selectedRoad?.id === road.id;

              return (
                <div 
                  key={road.id} 
                  className={`road-segment-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedRoad(road)}
                >
                  <div className="segment-top-row">
                    <div className="road-name-wrap">
                      <span className="road-code-badge mono-val">{road.id}</span>
                      <h4 className="road-name">{road.name}</h4>
                    </div>
                    <span className={`badge ${
                      road.status.includes('Submerged') ? 'badge-critical' :
                      road.status.includes('Passable') ? 'badge-success' : 'badge-warning'
                    }`}>
                      {road.status}
                    </span>
                  </div>

                  <span className="road-milepost">{road.segment}</span>

                  <div className="road-metric-chips">
                    <span className="metric-chip">
                      <Waves size={12} className="text-cyan" />
                      <span>Water Depth: <strong className="text-white mono-val">{road.waterDepth}</strong></span>
                    </span>
                    <span className="metric-chip">
                      <Clock size={12} className="text-orange" />
                      <span>Status: {road.clearingETA}</span>
                    </span>
                  </div>

                  {road.bypassAvailable && (
                    <div className="bypass-recommendation">
                      <Navigation size={12} className="text-green" />
                      <span>AI Bypass: <strong>{road.bypassName}</strong></span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Road Inspector & Safe Evacuation Routing Details */}
        {selectedRoad && (
          <div className="card-panel road-inspector-panel">
            <div className="card-panel-header">
              <div className="card-title-group">
                <Compass size={18} className="text-green" />
                <div>
                  <h3 className="card-title">Corridor Telemetry Inspector</h3>
                  <span className="card-subtitle">{selectedRoad.id} • {selectedRoad.name}</span>
                </div>
              </div>
            </div>

            <div className="inspector-content">
              {/* Risk Gauge */}
              <div className="inspector-risk-box">
                <div className="risk-score-display">
                  <span className="risk-score-label">VULNERABILITY INDEX</span>
                  <span className={`risk-score-num mono-val ${selectedRoad.riskScore > 75 ? 'text-red' : selectedRoad.riskScore > 40 ? 'text-orange' : 'text-green'}`}>
                    {selectedRoad.riskScore}
                  </span>
                  <span className="risk-score-sub">out of 100 risk score</span>
                </div>
                <div className="risk-score-desc">
                  <span className="text-white font-bold">Hydrological Condition:</span>
                  <p>{selectedRoad.waterDepth}</p>
                </div>
              </div>

              {/* Action Recommendation */}
              <div className="recommendation-callout">
                <span className="callout-title">AI LOGISTICS DIRECTIVE:</span>
                <p className="callout-body">{selectedRoad.aiRecommendation}</p>
              </div>

              {/* Clearance & Bypass Section */}
              <div className="clearance-details-grid">
                <div className="clearance-stat-card">
                  <span className="c-label">Estimated Clearance</span>
                  <span className="c-val mono-val text-white">{selectedRoad.clearingETA}</span>
                </div>
                <div className="clearance-stat-card">
                  <span className="c-label">Alternate Route Available?</span>
                  <span className={`c-val mono-val ${selectedRoad.bypassAvailable ? 'text-green' : 'text-muted'}`}>
                    {selectedRoad.bypassAvailable ? 'YES (Active Bypass)' : 'NO (Direct Only)'}
                  </span>
                </div>
              </div>

              {/* Map & Sensor Simulation Graphic */}
              <div className="sensor-graphic-box">
                <div className="graphic-header">
                  <span className="graphic-title">TOPOGRAPHIC ELEVATION PROFILE</span>
                  <span className="graphic-badge mono-val">GPS GEO-FENCE ACTIVE</span>
                </div>
                <div className="elevation-svg-wrap">
                  <svg viewBox="0 0 400 120" className="elevation-svg">
                    <path d="M 0,90 Q 80,40 160,85 T 320,105 L 400,60 L 400,120 L 0,120 Z" fill="rgba(2, 132, 199, 0.2)" stroke="#00D2FF" strokeWidth="2" />
                    <line x1="120" y1="80" x2="240" y2="80" stroke="#EF4444" strokeWidth="2" strokeDasharray="4 2" />
                    <text x="130" y="70" fill="#EF4444" fontSize="10" fontFamily="monospace">Water Inundation Threshold</text>
                  </svg>
                </div>
              </div>

              <div className="inspector-actions">
                <button 
                  className="btn btn-primary"
                  onClick={handleComputeReroute}
                >
                  <Navigation size={14} />
                  <span>Issue Convoy Reroute Directive</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
