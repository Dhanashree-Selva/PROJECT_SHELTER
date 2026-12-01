import React, { useState } from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles, 
  Radio, 
  MapPin
} from 'lucide-react';
import { RECENT_UPDATES } from '../data/mockData';
import './RecentUpdatesFeed.css';

export default function RecentUpdatesFeed() {
  const [filter, setFilter] = useState('ALL');

  const filteredUpdates = RECENT_UPDATES.filter(item => {
    if (filter === 'ALL') return true;
    if (filter === 'CRITICAL') return item.type === 'Critical';
    if (filter === 'SUCCESS') return item.type === 'Success';
    if (filter === 'AI') return item.badge.includes('AI') || item.type === 'Warning';
    return true;
  });

  const getStatusIcon = (type) => {
    switch (type) {
      case 'Critical':
        return <AlertTriangle size={15} className="text-red" />;
      case 'Warning':
        return <Sparkles size={15} className="text-orange" />;
      case 'Success':
        return <CheckCircle2 size={15} className="text-green" />;
      default:
        return <Radio size={15} className="text-cyan" />;
    }
  };

  return (
    <div className="card-panel recent-updates-panel">
      {/* Header */}
      <div className="card-panel-header">
        <div className="card-title-group">
          <Radio size={18} className="text-cyan" />
          <div>
            <h3 className="card-title">Live Crisis Situation Feed (SITREP)</h3>
            <span className="card-subtitle">Real-time field intelligence, aerial reconnaissance & road cut-off alerts</span>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="feed-filters">
          {['ALL', 'CRITICAL', 'AI', 'SUCCESS'].map((f) => (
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

      {/* Feed list */}
      <div className="updates-stream">
        {filteredUpdates.map((update) => (
          <div key={update.id} className={`stream-item ${update.type.toLowerCase()}`}>
            <div className="stream-time-col">
              <span className="stream-timestamp mono-val">{update.timestamp}</span>
              <div className="stream-icon-circle">
                {getStatusIcon(update.type)}
              </div>
              <div className="stream-connector-line"></div>
            </div>

            <div className="stream-content-box">
              <div className="stream-item-top">
                <span className={`badge ${
                  update.type === 'Critical' ? 'badge-critical' :
                  update.type === 'Warning' ? 'badge-warning' :
                  update.type === 'Success' ? 'badge-success' : 'badge-info'
                }`}>
                  {update.badge}
                </span>
                <span className="stream-source mono-val">SRC: {update.source}</span>
              </div>

              <h4 className="stream-title">{update.title}</h4>
              <p className="stream-description">{update.description}</p>

              <div className="stream-item-footer">
                <div className="coord-tag">
                  <MapPin size={11} className="text-cyan" />
                  <span>{update.coordinates}</span>
                </div>
                <span className="update-id mono-val">{update.id}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
