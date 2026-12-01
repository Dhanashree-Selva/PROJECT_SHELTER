import React, { useState, useEffect } from 'react';
import { 
  AlertOctagon, 
  Sparkles, 
  Send, 
  Check, 
  ShieldAlert
} from 'lucide-react';
import { PRIORITY_LOCATIONS } from '../data/mockData';
import { fetchPriorityLocations, dispatchPriorityOrder } from '../api/client';
import './PriorityLocations.css';

export default function PriorityLocations() {
  const [locations, setLocations] = useState(PRIORITY_LOCATIONS);
  const [dispatchedMap, setDispatchedMap] = useState({});

  useEffect(() => {
    let active = true;
    fetchPriorityLocations()
      .then((res) => {
        if (!active || !res?.priorities) return;
        setLocations(
          res.priorities.map((p) => ({
            rank: p.rank,
            id: p.id,
            location: p.location,
            urgencyScore: p.urgency_score,
            riskFactor: p.risk_factor,
            bottleneck: p.bottleneck,
            immediateDemand: p.immediate_demand,
            aiConfidence: p.ai_confidence,
            actionLabel: p.action_label,
            status: p.status,
          }))
        );
        const preDispatched = {};
        res.priorities.forEach((p) => {
          if (p.dispatched) preDispatched[p.id] = true;
        });
        setDispatchedMap((prev) => ({ ...preDispatched, ...prev }));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const handleActionDispatch = async (id) => {
    setDispatchedMap((prev) => ({
      ...prev,
      [id]: true,
    }));
    try {
      await dispatchPriorityOrder(id);
    } catch {
      // UI state already updated optimistically
    }
  };

  return (
    <div className="card-panel priority-locations-panel">
      {/* Panel Header */}
      <div className="card-panel-header">
        <div className="card-title-group">
          <AlertOctagon size={18} className="text-red" />
          <div>
            <h3 className="card-title">Priority Locations (AI Vulnerability Ranking)</h3>
            <span className="card-subtitle">Highest pre-disaster impact probability requiring early resource insertion</span>
          </div>
        </div>

        <div className="ai-engine-badge">
          <Sparkles size={13} className="text-cyan" />
          <span>ML Predictive Urgency Index</span>
        </div>
      </div>

      {/* Priority Cards Grid */}
      <div className="priority-cards-grid">
        {locations.map((loc) => {
          const isDispatched = dispatchedMap[loc.id];

          return (
            <div key={loc.id} className={`priority-card rank-${loc.rank}`}>
              {/* Header */}
              <div className="priority-card-header">
                <div className="priority-title-box">
                  <span className={`priority-rank-badge rank-${loc.rank}`}>
                    RANK {loc.rank}
                  </span>
                  <div>
                    <h4 className="priority-loc-name">{loc.location}</h4>
                    <span className="priority-loc-id">{loc.id}</span>
                  </div>
                </div>

                <div className="urgency-score-box">
                  <span className="urgency-num mono-val">{loc.urgencyScore}</span>
                  <span className="urgency-max">/100</span>
                  <span className="urgency-label">URGENCY</span>
                </div>
              </div>

              {/* Risk Factor Banner */}
              <div className="priority-risk-banner">
                <ShieldAlert size={14} className="risk-icon text-red" />
                <span className="risk-text">{loc.riskFactor}</span>
              </div>

              {/* Details & Bottleneck */}
              <div className="priority-details">
                <div className="detail-line">
                  <span className="detail-tag">CRITICAL BOTTLENECK:</span>
                  <span className="detail-desc">{loc.bottleneck}</span>
                </div>
                <div className="detail-line">
                  <span className="detail-tag">IMMEDIATE NEED:</span>
                  <span className="detail-desc highlight">{loc.immediateDemand}</span>
                </div>
              </div>

              {/* Footer with AI Confidence and Action Dispatch */}
              <div className="priority-card-footer">
                <div className="ai-confidence-pill">
                  <Sparkles size={12} className="text-cyan" />
                  <span>AI Confidence: <strong className="mono-val text-white">{loc.aiConfidence}</strong></span>
                </div>

                <button 
                  className={`btn-priority-dispatch ${isDispatched ? 'dispatched' : ''}`}
                  onClick={() => handleActionDispatch(loc.id)}
                  disabled={isDispatched}
                >
                  {isDispatched ? (
                    <>
                      <Check size={14} className="text-green" />
                      <span>Order Dispatched</span>
                    </>
                  ) : (
                    <>
                      <Send size={13} />
                      <span>{loc.actionLabel}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
