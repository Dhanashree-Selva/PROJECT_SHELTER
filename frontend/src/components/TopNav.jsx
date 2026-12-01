import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Radio, 
  Clock, 
  Bell, 
  RefreshCw, 
  AlertTriangle,
  CheckCircle2,
  Wind
} from 'lucide-react';
import { DISASTER_EVENT } from '../data/mockData';
import './TopNav.css';

export default function TopNav({ activeTab, onSimulateRefresh, isSimulating }) {
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format date and time
  const formattedDate = currentTime.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  const formattedTime = currentTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  const utcTime = currentTime.toUTCString().slice(17, 25);

  return (
    <header className="topnav">
      {/* Brand & Mission Tag */}
      <div className="topnav-left">
        <div className="brand-badge">
          <div className="brand-icon-wrapper">
            <ShieldAlert className="brand-shield-icon" size={24} />
            <span className="brand-pulse-dot"></span>
          </div>
          <div className="brand-text-container">
            <div className="brand-title-row">
              <span className="brand-title">PROJECT SHELTER</span>
              <span className="version-pill">PREDICTIVE v2.4</span>
            </div>
            <span className="brand-tagline">Predict Where Help Is Needed Before Disaster Hits</span>
          </div>
        </div>

        {/* Current Active Module Breadcrumb */}
        <div className="module-breadcrumb">
          <span className="crumb-separator">/</span>
          <span className="crumb-active">{activeTab.toUpperCase()}</span>
        </div>
      </div>

      {/* Middle: Disaster Monitoring Status HUD */}
      <div className="topnav-center">
        <div className="monitoring-hud">
          <div className="monitoring-signal">
            <span className="signal-beacon pulse-red"></span>
            <Radio size={16} className="signal-icon" />
            <span className="signal-text">LIVE SATELLITE RADAR</span>
          </div>

          <div className="monitoring-details">
            <div className="event-name-row">
              <span className="event-badge">{DISASTER_EVENT.name}</span>
              <span className="event-category">{DISASTER_EVENT.category}</span>
            </div>
            <div className="event-telemetry">
              <span className="telemetry-item">
                <Wind size={12} className="telemetry-icon" />
                <span>{DISASTER_EVENT.windSpeed}</span>
              </span>
              <span className="telemetry-divider">•</span>
              <span className="telemetry-item alert-orange">
                <AlertTriangle size={12} />
                <span>Landfall: {DISASTER_EVENT.landfallETA}</span>
              </span>
            </div>
          </div>

          <div className="threat-level-tag">
            <span className="threat-label">DEFCON DISASTER</span>
            <span className="threat-level">CODE ORANGE</span>
          </div>
        </div>
      </div>

      {/* Right: Date, Time & Controls */}
      <div className="topnav-right">
        {/* Real-time Digital Clock */}
        <div className="clock-widget">
          <div className="clock-row">
            <Clock size={14} className="clock-icon" />
            <span className="clock-time">{formattedTime} <span className="clock-zone">IST</span></span>
          </div>
          <div className="clock-meta">
            <span className="clock-date">{formattedDate}</span>
            <span className="clock-utc">({utcTime} UTC)</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="nav-actions">
          <button 
            className={`btn-action ${isSimulating ? 'simulating' : ''}`}
            onClick={onSimulateRefresh}
            title="Run 6-hour Pre-Disaster Prediction Simulation"
          >
            <RefreshCw size={14} className={isSimulating ? 'spin-icon' : ''} />
            <span>{isSimulating ? 'Running ML...' : 'Run Forecast Sim'}</span>
          </button>

          <div className="notification-wrapper">
            <button 
              className="btn-icon-nav"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              title="Alert Notifications"
            >
              <Bell size={18} />
              <span className="notification-badge-dot">3</span>
            </button>

            {notificationsOpen && (
              <div className="notification-popover">
                <div className="popover-header">
                  <span className="popover-title">Active Critical Alerts (3)</span>
                  <span className="mark-read">Automated Feed</span>
                </div>
                <div className="popover-list">
                  <div className="popover-item critical">
                    <AlertTriangle size={14} className="text-red" />
                    <div>
                      <p className="popover-text">NH-16 Milepost 44 flooded. All heavy convoys diverted.</p>
                      <span className="popover-time">2m ago</span>
                    </div>
                  </div>
                  <div className="popover-item warning">
                    <Wind size={14} className="text-orange" />
                    <div>
                      <p className="popover-text">Squall wind threshold exceeded in Sector 2 Mangrove Reach.</p>
                      <span className="popover-time">8m ago</span>
                    </div>
                  </div>
                  <div className="popover-item success">
                    <CheckCircle2 size={14} className="text-green" />
                    <div>
                      <p className="popover-text">Backup power restored at Delta Apex Relief Hub.</p>
                      <span className="popover-time">45m ago</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
