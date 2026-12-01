import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Search, 
  Filter, 
  Eye, 
  Droplets,
  Utensils,
  HeartPulse,
  Building
} from 'lucide-react';
import { AFFECTED_AREAS, RELIEF_CENTERS } from '../data/mockData';
import { fetchSectors, fetchShelters } from '../api/client';
import './AffectedAreasTable.css';

export default function AffectedAreasTable({ onSelectArea }) {
  const [activeSubTab, setActiveSubTab] = useState('areas'); // 'areas' or 'centers'
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [areas, setAreas] = useState(AFFECTED_AREAS);
  const [centers, setCenters] = useState(RELIEF_CENTERS);

  useEffect(() => {
    let active = true;
    Promise.all([fetchSectors(), fetchShelters()])
      .then(([secRes, shRes]) => {
        if (!active) return;
        if (secRes?.sectors?.length) {
          setAreas(
            secRes.sectors.map((s) => ({
              id: s.id,
              name: s.name,
              zone: s.zone,
              severity: s.severity,
              population: s.population,
              evacuationStatus: s.evacuation_status,
              floodRiskProbability: s.flood_risk_probability,
              predictedDemand: {
                water: s.predicted_demand.water_liters,
                food: s.predicted_demand.food_rations,
                meds: s.predicted_demand.medicine_kits,
              },
              assignedReliefCenter: s.assigned_relief_center,
              centerDistance: s.center_distance,
              etaSupplies: s.eta_supplies,
              roadStatus: s.road_status,
              priorityRank: s.priority_rank,
              contactOfficer: s.contact_officer,
              specialNeeds: s.special_needs,
            }))
          );
        }
        if (shRes?.shelters?.length) {
          setCenters(
            shRes.shelters.map((c) => ({
              id: c.id,
              name: c.name,
              type: c.type,
              location: c.location,
              capacity: c.capacity,
              currentOccupants: c.current_occupants,
              occupancyPct: c.occupancy_pct,
              medicalStaff: c.medical_staff,
              gensetFuelHours: c.genset_fuel_hours,
              stockStatus: c.stock_status,
              waterStorageLiters: c.water_storage_liters,
              lat: c.coordinates.lat,
              lng: c.coordinates.lng,
            }))
          );
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const filteredAreas = areas.filter(area => {
    const matchesSearch = area.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          area.zone.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          area.assignedReliefCenter.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = severityFilter === 'ALL' || area.severity.toUpperCase() === severityFilter.toUpperCase();
    return matchesSearch && matchesSeverity;
  });

  const filteredCenters = centers.filter(center => {
    return center.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           center.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
           center.location.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="card-panel affected-areas-panel">
      {/* Panel Header */}
      <div className="card-panel-header">
        <div className="card-title-group">
          <MapPin size={18} className="text-cyan" />
          <div>
            <h3 className="card-title">Affected Areas & Relief Centers</h3>
            <span className="card-subtitle">Real-time demographic vulnerability and shelter staging</span>
          </div>
        </div>

        {/* Tab switch between Areas and Centers */}
        <div className="subtab-pill-group">
          <button 
            className={`subtab-pill ${activeSubTab === 'areas' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('areas')}
          >
            <MapPin size={13} />
            <span>Affected Sectors ({areas.length})</span>
          </button>
          <button 
            className={`subtab-pill ${activeSubTab === 'centers' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('centers')}
          >
            <Building size={13} />
            <span>Relief Shelters ({centers.length})</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="table-controls-row">
        <div className="search-input-wrapper">
          <Search size={15} className="search-icon" />
          <input 
            type="text"
            className="search-input"
            placeholder={activeSubTab === 'areas' ? "Search sector, zone, or relief center..." : "Search shelter name or location..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {activeSubTab === 'areas' && (
          <div className="severity-filter-group">
            <Filter size={14} className="filter-icon" />
            <span className="filter-label">Severity:</span>
            {['ALL', 'CRITICAL', 'HIGH', 'MODERATE'].map((sev) => (
              <button
                key={sev}
                className={`filter-btn ${severityFilter === sev ? 'active' : ''}`}
                onClick={() => setSeverityFilter(sev)}
              >
                {sev}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content: Sectors Table */}
      {activeSubTab === 'areas' ? (
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Priority / Sector</th>
                <th>Zone</th>
                <th>Severity</th>
                <th>Population</th>
                <th>Flood Risk</th>
                <th>Predicted Demand</th>
                <th>Assigned Shelter</th>
                <th>Supply ETA</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredAreas.map((area) => (
                <tr key={area.id} className="table-row-hover" onClick={() => onSelectArea?.(area)}>
                  <td>
                    <div className="sector-id-cell">
                      <span className={`priority-rank rank-${area.priorityRank}`}>#{area.priorityRank}</span>
                      <div>
                        <div className="sector-name">{area.name}</div>
                        <span className="sector-code">{area.id}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="zone-tag">{area.zone}</span>
                  </td>
                  <td>
                    <span className={`badge ${
                      area.severity === 'Critical' ? 'badge-critical' :
                      area.severity === 'High' ? 'badge-warning' : 'badge-neutral'
                    }`}>
                      {area.severity}
                    </span>
                  </td>
                  <td>
                    <div className="pop-cell">
                      <span className="pop-total mono-val">{area.population.toLocaleString()}</span>
                      <span className="pop-evac">{area.evacuationStatus}</span>
                    </div>
                  </td>
                  <td>
                    <div className="flood-risk-cell">
                      <div className="flood-risk-num">
                        <span className={`mono-val ${area.floodRiskProbability > 85 ? 'text-red' : area.floodRiskProbability > 65 ? 'text-orange' : 'text-cyan'}`}>
                          {area.floodRiskProbability}%
                        </span>
                      </div>
                      <div className="mini-progress-track">
                        <div 
                          className="mini-progress-fill"
                          style={{ 
                            width: `${area.floodRiskProbability}%`,
                            backgroundColor: area.floodRiskProbability > 85 ? '#EF4444' : area.floodRiskProbability > 65 ? '#FF6B00' : '#00D2FF'
                          }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="predicted-demand-chips">
                      <span className="demand-chip water" title="Predicted Water">
                        <Droplets size={11} /> {(area.predictedDemand.water / 1000).toFixed(0)}kL
                      </span>
                      <span className="demand-chip food" title="Predicted Food Rations">
                        <Utensils size={11} /> {(area.predictedDemand.food / 1000).toFixed(0)}k
                      </span>
                      <span className="demand-chip meds" title="Predicted Medical Kits">
                        <HeartPulse size={11} /> {area.predictedDemand.meds}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="shelter-assigned-cell">
                      <span className="shelter-name">{area.assignedReliefCenter}</span>
                      <span className="shelter-dist">{area.centerDistance}</span>
                    </div>
                  </td>
                  <td>
                    <span className="eta-badge">{area.etaSupplies}</span>
                  </td>
                  <td>
                    <button 
                      className="btn-view-details"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectArea?.(area);
                      }}
                      title="Inspect Sector Details"
                    >
                      <Eye size={14} />
                      <span>Telemetry</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Content: Relief Centers Table */
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Shelter Facility</th>
                <th>Type</th>
                <th>Location</th>
                <th>Capacity / Occupancy</th>
                <th>Load Bar</th>
                <th>Genset Backup</th>
                <th>Medical Crew</th>
                <th>Stock Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredCenters.map((center) => (
                <tr key={center.id} className="table-row-hover">
                  <td>
                    <div className="shelter-header-cell">
                      <span className="center-id-badge">{center.id}</span>
                      <span className="center-name-bold">{center.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="shelter-type-tag">{center.type}</span>
                  </td>
                  <td>
                    <span className="shelter-loc-tag">{center.location}</span>
                  </td>
                  <td>
                    <div className="occupancy-info">
                      <span className="mono-val text-white">{center.currentOccupants.toLocaleString()}</span>
                      <span className="text-muted"> / {center.capacity.toLocaleString()} cap</span>
                    </div>
                  </td>
                  <td>
                    <div className="load-bar-wrap">
                      <div className="load-bar-header">
                        <span className="load-val mono-val">{center.occupancyPct}%</span>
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
                  </td>
                  <td>
                    <span className="genset-badge mono-val">{center.gensetFuelHours} Hours Fuel</span>
                  </td>
                  <td>
                    <span className="med-crew-badge mono-val">{center.medicalStaff} Staff</span>
                  </td>
                  <td>
                    <span className={`badge ${
                      center.stockStatus.includes('Critical') ? 'badge-critical' :
                      center.stockStatus.includes('Refill') ? 'badge-warning' : 'badge-success'
                    }`}>
                      {center.stockStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
