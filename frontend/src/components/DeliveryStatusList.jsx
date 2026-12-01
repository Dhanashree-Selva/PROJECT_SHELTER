import React, { useState } from 'react';
import { 
  Truck, 
  Plane, 
  Anchor, 
  Clock, 
  MapPin, 
  AlertTriangle, 
  ArrowRight
} from 'lucide-react';
import { DELIVERY_STATUS_CONVOYS } from '../data/mockData';
import './DeliveryStatusList.css';

export default function DeliveryStatusList() {
  const [filter, setFilter] = useState('ALL');

  const filteredConvoys = DELIVERY_STATUS_CONVOYS.filter(item => {
    if (filter === 'ALL') return true;
    if (filter === 'TRANSIT') return item.status === 'In Transit' || item.status === 'In Flight';
    if (filter === 'REROUTED') return item.status === 'Rerouting';
    if (filter === 'DELIVERED') return item.status === 'Delivered';
    return true;
  });

  const getVehicleIcon = (type) => {
    if (type.toLowerCase().includes('drone') || type.toLowerCase().includes('helicopter')) {
      return <Plane size={16} className="text-cyan" />;
    }
    if (type.toLowerCase().includes('barge') || type.toLowerCase().includes('marine') || type.toLowerCase().includes('flotilla')) {
      return <Anchor size={16} className="text-blue" />;
    }
    return <Truck size={16} className="text-orange" />;
  };

  return (
    <div className="card-panel delivery-status-panel">
      {/* Panel Header */}
      <div className="card-panel-header">
        <div className="card-title-group">
          <Truck size={18} className="text-orange" />
          <div>
            <h3 className="card-title">Delivery Status & Fleet Telemetry</h3>
            <span className="card-subtitle">Active convoys, air-lift squadrons & amphibious relief transit</span>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="delivery-filter-pills">
          {['ALL', 'TRANSIT', 'REROUTED', 'DELIVERED'].map((f) => (
            <button
              key={f}
              className={`filter-pill ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Convoy Cards List */}
      <div className="convoy-card-list">
        {filteredConvoys.map((convoy) => (
          <div key={convoy.id} className="convoy-card">
            {/* Top row */}
            <div className="convoy-top-row">
              <div className="convoy-identity">
                <div className="convoy-icon-wrap">
                  {getVehicleIcon(convoy.type)}
                </div>
                <div>
                  <div className="convoy-name-wrap">
                    <span className="convoy-name">{convoy.callsign}</span>
                    <span className="convoy-id-pill mono-val">{convoy.id}</span>
                  </div>
                  <span className="convoy-type-text">{convoy.type} • Lead: {convoy.driverLead}</span>
                </div>
              </div>

              <div className="convoy-status-badges">
                <span className={`badge ${
                  convoy.status === 'Rerouting' ? 'badge-critical' :
                  convoy.status === 'Delivered' ? 'badge-success' : 'badge-info'
                }`}>
                  {convoy.status === 'Rerouting' && <AlertTriangle size={11} />}
                  {convoy.status}
                </span>
                <span className="convoy-eta mono-val">
                  <Clock size={12} />
                  <span>{convoy.eta}</span>
                </span>
              </div>
            </div>

            {/* Origin to Destination Route */}
            <div className="convoy-route-path">
              <div className="route-stop">
                <MapPin size={13} className="text-muted" />
                <span className="route-loc">{convoy.origin}</span>
              </div>
              <div className="route-arrow-line">
                <div className="route-line-dashed"></div>
                <ArrowRight size={13} className="text-cyan" />
              </div>
              <div className="route-stop dest">
                <MapPin size={13} className="text-cyan" />
                <span className="route-loc dest">{convoy.destination}</span>
              </div>
            </div>

            {/* Cargo manifest */}
            <div className="convoy-cargo-box">
              <span className="cargo-tag">CARGO MANIFEST:</span>
              <span className="cargo-text">{convoy.cargo}</span>
            </div>

            {/* Progress Bar & Telemetry */}
            <div className="convoy-progress-section">
              <div className="progress-labels-row">
                <span className="route-condition-alert">
                  {convoy.routeCondition}
                </span>
                <span className="convoy-progress-pct mono-val text-cyan">
                  {convoy.progress}% En Route
                </span>
              </div>
              <div className="convoy-progress-track">
                <div 
                  className="convoy-progress-bar"
                  style={{ 
                    width: `${convoy.progress}%`,
                    backgroundColor: convoy.status === 'Rerouting' ? '#EF4444' : convoy.status === 'Delivered' ? '#10B981' : '#00D2FF'
                  }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
