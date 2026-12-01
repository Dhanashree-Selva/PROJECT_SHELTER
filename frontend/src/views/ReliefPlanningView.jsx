import React, { useState } from 'react';
import {
  LifeBuoy,
  Building,
  HeartPulse,
  Zap,
  Droplet,
  PhoneCall,
  MapPin
} from 'lucide-react';
import { RELIEF_CENTERS } from '../data/mockData';
import './ReliefPlanningView.css';

export default function ReliefPlanningView() {
  const [selectedCenter, setSelectedCenter] = useState(RELIEF_CENTERS[0]);

  return (
    <div className="relief-planning-view">
      {/* View Header */}
      <div className="view-page-header">
        <div>
          <div className="view-tag-row">
            <span className="badge badge-warning">CIVIL PROTECTION COMMAND</span>
            <span className="model-version mono-val">SHELTER CAPACITY & TRIAGE READINESS</span>
          </div>
          <h2 className="view-page-title">Relief Planning & Shelter Operations</h2>
          <p className="view-page-desc">
            Strategic management of designated cyclone shelters, field hospitals, power resilience, and civilian safe staging areas across the district.
          </p>
        </div>

        <div className="total-shelter-badge">
          <Building size={20} className="text-cyan" />
          <div>
            <span className="acc-label">Total Safe Capacity</span>
            <span className="acc-val mono-val text-white">56,500 Beds / 79% Full</span>
          </div>
        </div>
      </div>

      {/* Shelter Cards Grid */}
      <div className="shelter-cards-grid">
        {RELIEF_CENTERS.map((center) => {
          const isSelected = selectedCenter?.id === center.id;

          return (
            <div
              key={center.id}
              className={`shelter-card ${isSelected ? 'selected' : ''}`}
              onClick={() => setSelectedCenter(center)}
            >
              <div className="shelter-card-header">
                <div>
                  <span className="shelter-id-pill mono-val">{center.id}</span>
                  <h3 className="shelter-card-name">{center.name}</h3>
                </div>
                <span className={`badge ${center.stockStatus.includes('Critical') ? 'badge-critical' :
                    center.stockStatus.includes('Refill') ? 'badge-warning' : 'badge-success'
                  }`}>
                  {center.stockStatus}
                </span>
              </div>

              <div className="shelter-type-row">
                <span className="shelter-type">{center.type}</span>
                <span className="shelter-loc">
                  <MapPin size={11} className="text-muted" /> {center.location}
                </span>
              </div>

              {/* Occupancy Progress */}
              <div className="shelter-occupancy-wrap">
                <div className="occupancy-labels">
                  <span>Occupancy</span>
                  <span className="mono-val text-white">
                    {center.currentOccupants.toLocaleString()} / {center.capacity.toLocaleString()} ({center.occupancyPct}%)
                  </span>
                </div>
                <div className="mini-progress-track">
                  <div
                    className="mini-progress-fill"
                    style={{
                      width: `${center.occupancyPct}%`,
                      backgroundColor: center.occupancyPct > 90 ? '#EF4444' : center.occupancyPct > 75 ? '#FF6B00' : '#10B981'
                    }}
                  ></div>
                </div>
              </div>

              {/* Auxiliary Metrics */}
              <div className="shelter-quick-specs">
                <div className="spec-badge">
                  <Zap size={12} className="text-orange" />
                  <span>{center.gensetFuelHours}h Generator Fuel</span>
                </div>
                <div className="spec-badge">
                  <HeartPulse size={12} className="text-green" />
                  <span>{center.medicalStaff} Doctors & Paramedics</span>
                </div>
                <div className="spec-badge">
                  <Droplet size={12} className="text-cyan" />
                  <span>{(center.waterStorageLiters / 1000).toFixed(0)}kL Water Tank</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Shelter Detailed Operations Desk */}
      {selectedCenter && (
        <div className="card-panel shelter-detail-desk">
          <div className="card-panel-header">
            <div className="card-title-group">
              <LifeBuoy size={18} className="text-cyan" />
              <div>
                <h3 className="card-title">Operations Desk: {selectedCenter.name}</h3>
                <span className="card-subtitle">GPS: {selectedCenter.lat}° N, {selectedCenter.lng}° E • Type: {selectedCenter.type}</span>
              </div>
            </div>
            <button
              className="btn btn-secondary"
              onClick={() => alert(`Direct satellite comms established with ${selectedCenter.name} Field Station.`)}
            >
              <PhoneCall size={14} className="text-green" />
              <span>Contact Station Master</span>
            </button>
          </div>

          <div className="desk-three-col-grid">
            <div className="desk-block">
              <h4 className="desk-block-title">LIFE SUPPORT LOGISTICS</h4>
              <div className="desk-stat-list">
                <div className="desk-stat-row">
                  <span className="text-muted">Purified Water Reserve:</span>
                  <span className="mono-val text-white">{selectedCenter.waterStorageLiters.toLocaleString()} Liters</span>
                </div>
                <div className="desk-stat-row">
                  <span className="text-muted">Backup Generator Capacity:</span>
                  <span className="mono-val text-orange">{selectedCenter.gensetFuelHours} Hours Runtime</span>
                </div>
                <div className="desk-stat-row">
                  <span className="text-muted">Sanitation Mobile Suites:</span>
                  <span className="mono-val text-cyan">24 Chemical Latrines</span>
                </div>
              </div>
            </div>

            <div className="desk-block">
              <h4 className="desk-block-title">MEDICAL TRIAGE & VACCINE COLD-CHAIN</h4>
              <div className="desk-stat-list">
                <div className="desk-stat-row">
                  <span className="text-muted">Active Medical Personnel:</span>
                  <span className="mono-val text-green">{selectedCenter.medicalStaff} Specialized Staff</span>
                </div>
                <div className="desk-stat-row">
                  <span className="text-muted">Trauma Beds:</span>
                  <span className="mono-val text-white">45 Beds (12 ICU Capable)</span>
                </div>
                <div className="desk-stat-row">
                  <span className="text-muted">Anti-Venom / Cholera Kits:</span>
                  <span className="mono-val text-green">140 Ampoules in Cold Storage</span>
                </div>
              </div>
            </div>

            <div className="desk-block">
              <h4 className="desk-block-title">CIVILIAN SECURITY & EVACUATION</h4>
              <div className="desk-stat-list">
                <div className="desk-stat-row">
                  <span className="text-muted">Disaster Response Force:</span>
                  <span className="mono-val text-white">NDRF Battalion 4 Detachment</span>
                </div>
                <div className="desk-stat-row">
                  <span className="text-muted">Volunteer Stewards:</span>
                  <span className="mono-val text-cyan">68 Community Volunteers</span>
                </div>
                <div className="desk-stat-row">
                  <span className="text-muted">Perimeter Flood Protection:</span>
                  <span className="mono-val text-green">Reinforced Concrete 4.2m Wall</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
