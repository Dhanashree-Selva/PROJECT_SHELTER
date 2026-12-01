import React from 'react';
import { 
  X, 
  Droplets, 
  Utensils, 
  HeartPulse, 
  Navigation, 
  User, 
  AlertTriangle,
  Clock
} from 'lucide-react';
import './AreaDetailsModal.css';

export default function AreaDetailsModal({ area, onClose }) {
  if (!area) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title-row">
            <span className={`priority-rank rank-${area.priorityRank}`}>#{area.priorityRank}</span>
            <div>
              <h3 className="modal-title">{area.name}</h3>
              <span className="modal-subtitle">{area.zone} • Sector ID: {area.id}</span>
            </div>
          </div>
          <button className="btn-close-modal" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          {/* Top telemetry grid */}
          <div className="telemetry-grid">
            <div className="telemetry-cell">
              <span className="t-label">Severity Level</span>
              <span className={`badge ${
                area.severity === 'Critical' ? 'badge-critical' :
                area.severity === 'High' ? 'badge-warning' : 'badge-neutral'
              }`}>
                {area.severity}
              </span>
            </div>
            <div className="telemetry-cell">
              <span className="t-label">Population at Risk</span>
              <span className="t-val mono-val text-white">{area.population.toLocaleString()}</span>
            </div>
            <div className="telemetry-cell">
              <span className="t-label">Evacuation Status</span>
              <span className="t-val mono-val text-cyan">{area.evacuationStatus}</span>
            </div>
            <div className="telemetry-cell">
              <span className="t-label">Flood Probability</span>
              <span className={`t-val mono-val ${area.floodRiskProbability > 80 ? 'text-red' : 'text-orange'}`}>
                {area.floodRiskProbability}%
              </span>
            </div>
          </div>

          {/* AI Pre-Disaster Predicted Demands */}
          <div className="modal-section">
            <h4 className="section-label">AI PREDICTED RESOURCE DEMAND (72-HOUR HORIZON)</h4>
            <div className="demand-breakdown-cards">
              <div className="demand-stat-card water">
                <Droplets size={20} className="text-cyan" />
                <div className="demand-stat-info">
                  <span className="demand-stat-title">Drinking Water</span>
                  <span className="demand-stat-val mono-val">{(area.predictedDemand.water).toLocaleString()} L</span>
                  <span className="demand-stat-sub">3L/person emergency allocation</span>
                </div>
              </div>
              <div className="demand-stat-card food">
                <Utensils size={20} className="text-orange" />
                <div className="demand-stat-info">
                  <span className="demand-stat-title">Ration Kits</span>
                  <span className="demand-stat-val mono-val">{(area.predictedDemand.food).toLocaleString()} Kits</span>
                  <span className="demand-stat-sub">High-calorie emergency food</span>
                </div>
              </div>
              <div className="demand-stat-card meds">
                <HeartPulse size={20} className="text-green" />
                <div className="demand-stat-info">
                  <span className="demand-stat-title">Medical Supplies</span>
                  <span className="demand-stat-val mono-val">{area.predictedDemand.meds} Kits</span>
                  <span className="demand-stat-sub">Anti-venom, ORS, trauma packs</span>
                </div>
              </div>
            </div>
          </div>

          {/* Road and Access Route Telemetry */}
          <div className="modal-section">
            <h4 className="section-label">LOGISTICS & EVACUATION CORRIDOR</h4>
            <div className="route-status-card">
              <div className="route-card-line">
                <Navigation size={16} className="text-cyan" />
                <div>
                  <span className="route-bold-label">Assigned Safe Shelter:</span>
                  <span className="route-shelter-name"> {area.assignedReliefCenter} ({area.centerDistance} away)</span>
                </div>
              </div>
              <div className="route-card-line">
                <Clock size={16} className="text-orange" />
                <div>
                  <span className="route-bold-label">Estimated Transit Time:</span>
                  <span className="route-shelter-name"> {area.etaSupplies} under current squall conditions</span>
                </div>
              </div>
              <div className="route-card-line alert">
                <AlertTriangle size={16} className="text-red" />
                <div>
                  <span className="route-bold-label">Road Network Alert:</span>
                  <span className="route-alert-desc"> {area.roadStatus}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Field Officer & Special Demographics */}
          <div className="modal-section-columns">
            <div className="modal-subcard">
              <span className="subcard-title">FIELD COMMAND OFFICER</span>
              <div className="subcard-content">
                <User size={16} className="text-cyan" />
                <span>{area.contactOfficer}</span>
              </div>
            </div>
            <div className="modal-subcard">
              <span className="subcard-title">VULNERABLE DEMOGRAPHICS</span>
              <div className="subcard-content">
                <span className="text-orange">{area.specialNeeds}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
          <button 
            className="btn btn-primary"
            onClick={() => {
              alert(`Emergency supply order prioritized for ${area.name}! Convoy routing notified.`);
              onClose();
            }}
          >
            Dispatch Emergency Packet
          </button>
        </div>
      </div>
    </div>
  );
}
