import React from 'react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Route, 
  PackageCheck, 
  LifeBuoy, 
  FileText, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck,
  Activity,
  Cpu
} from 'lucide-react';
import './Sidebar.css';

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    badge: null,
    description: 'Real-time Crisis Overview'
  },
  {
    id: 'demand-prediction',
    label: 'Demand Prediction',
    icon: TrendingUp,
    badge: 'AI ACTIVE',
    badgeType: 'cyan',
    description: 'Pre-Disaster ML Forecast'
  },
  {
    id: 'road-analysis',
    label: 'Road Analysis',
    icon: Route,
    badge: '2 CUTS',
    badgeType: 'red',
    description: 'Network Flooding & Corridors'
  },
  {
    id: 'resource-allocation',
    label: 'Resource Allocation',
    icon: PackageCheck,
    badge: 'OPTIMIZED',
    badgeType: 'green',
    description: 'Stockpile & Dispatch Solver'
  },
  {
    id: 'relief-planning',
    label: 'Relief Planning',
    icon: LifeBuoy,
    badge: '5 HUBS',
    badgeType: 'orange',
    description: 'Shelter & Triage Operations'
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: FileText,
    badge: 'SITREP #07',
    badgeType: 'neutral',
    description: 'Executive Incident Audit'
  }
];

export default function Sidebar({ activeTab, setActiveTab, collapsed, setCollapsed }) {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Sidebar Header / Brand Mini */}
      <div className="sidebar-header">
        {!collapsed && (
          <div className="sidebar-brand-info">
            <span className="command-center-label">COMMAND SYSTEM</span>
            <span className="deployment-location">ODISHA COASTAL CORRIDOR</span>
          </div>
        )}
        <button 
          className="collapse-toggle-btn" 
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Main Navigation List */}
      <nav className="sidebar-nav">
        {!collapsed && <div className="nav-group-title">CORE MODULES</div>}
        
        <ul className="nav-list">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <li key={item.id} className="nav-item">
                <button
                  className={`nav-btn ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                  title={collapsed ? item.label : undefined}
                >
                  <div className="nav-btn-icon-wrapper">
                    <Icon size={20} className="nav-icon" />
                    {isActive && <span className="active-glow-indicator"></span>}
                  </div>

                  {!collapsed && (
                    <div className="nav-btn-content">
                      <div className="nav-label-row">
                        <span className="nav-label">{item.label}</span>
                        {item.badge && (
                          <span className={`nav-badge badge-${item.badgeType}`}>
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <span className="nav-subtext">{item.description}</span>
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Sidebar Footer: System Diagnostic HUD */}
      {!collapsed ? (
        <div className="sidebar-footer">
          <div className="system-status-box">
            <div className="status-box-header">
              <div className="status-box-title">
                <Cpu size={14} className="text-cyan" />
                <span>PREDICTIVE ENGINE</span>
              </div>
              <span className="engine-status-pill">ONLINE</span>
            </div>
            
            <div className="status-metrics">
              <div className="metric-row">
                <span className="metric-label">Model Accuracy:</span>
                <span className="metric-val text-green">94.8% F1</span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Sensor Latency:</span>
                <span className="metric-val text-cyan">42 ms</span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Disaster Radar:</span>
                <span className="metric-val text-orange">Syncing (Doppler)</span>
              </div>
            </div>

            <div className="threat-summary-bar">
              <div className="bar-track">
                <div className="bar-fill" style={{ width: '78%' }}></div>
              </div>
              <div className="bar-labels">
                <span>Vulnerability Score</span>
                <span className="text-orange">78/100 (High)</span>
              </div>
            </div>
          </div>

          <div className="operator-profile">
            <div className="operator-avatar">
              <span>ND</span>
            </div>
            <div className="operator-info">
              <span className="operator-name">Disaster Cmdr. Rao</span>
              <span className="operator-role">Crisis Response Lead</span>
            </div>
            <span className="operator-verified" title="Verified Authority">
              <ShieldCheck size={16} />
            </span>
          </div>
        </div>
      ) : (
        <div className="sidebar-footer-collapsed">
          <div className="collapsed-indicator" title="Model Online: 94.8% Accuracy">
            <Activity size={18} className="text-green pulse-icon" />
          </div>
        </div>
      )}
    </aside>
  );
}
