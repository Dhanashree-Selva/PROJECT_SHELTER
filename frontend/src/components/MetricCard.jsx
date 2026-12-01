import React from 'react';
import { 
  Users, 
  Droplets, 
  Utensils, 
  HeartPulse, 
  Boxes, 
  TrendingUp
} from 'lucide-react';
import './MetricCard.css';

const CARD_CONFIGS = {
  affectedPopulation: {
    title: 'Affected Population',
    icon: Users,
    accentColor: '#38BDF8', // Blue
    borderClass: 'border-blue',
    iconBgClass: 'icon-bg-blue',
    formatValue: (val) => val.toLocaleString(),
    getMeta: (data) => ({
      badgeText: 'PRE-IMPACT EXP',
      badgeClass: 'badge-warning',
      progressLabel: 'Evacuation Progress',
      progressVal: 64.2,
      progressColor: '#38BDF8',
      footLabel: 'High Inundation Zone',
      footVal: `${data.highRiskPct}% (${(76400).toLocaleString()})`
    })
  },
  waterRequired: {
    title: 'Water Required',
    icon: Droplets,
    accentColor: '#00D2FF', // Cyan
    borderClass: 'border-cyan',
    iconBgClass: 'icon-bg-cyan',
    formatValue: (val) => `${(val / 1000).toFixed(1)}k L`,
    getMeta: (data) => ({
      badgeText: 'CRITICAL NEED',
      badgeClass: 'badge-critical',
      progressLabel: 'Fulfilled / Dispatched',
      progressVal: data.fulfilledPct,
      progressColor: '#00D2FF',
      footLabel: 'Remaining Deficit',
      footVal: `${(data.deficit / 1000).toFixed(1)}k Liters`
    })
  },
  foodRequired: {
    title: 'Food Required',
    icon: Utensils,
    accentColor: '#FF6B00', // Orange
    borderClass: 'border-orange',
    iconBgClass: 'icon-bg-orange',
    formatValue: (val) => `${(val / 1000).toFixed(1)}k Packs`,
    getMeta: (data) => ({
      badgeText: '72H SURVIVAL RATIONS',
      badgeClass: 'badge-warning',
      progressLabel: 'Target Dispatched',
      progressVal: data.fulfilledPct,
      progressColor: '#FF6B00',
      footLabel: 'Warehouse Deficit',
      footVal: `${(data.deficit / 1000).toFixed(1)}k Kits`
    })
  },
  medicinesRequired: {
    title: 'Medicines Required',
    icon: HeartPulse,
    accentColor: '#10B981', // Green
    borderClass: 'border-green',
    iconBgClass: 'icon-bg-green',
    formatValue: (val) => `${(val).toLocaleString()} Kits`,
    getMeta: (data) => ({
      badgeText: 'HIGH READINESS',
      badgeClass: 'badge-success',
      progressLabel: 'Air & Ground Staged',
      progressVal: data.fulfilledPct,
      progressColor: '#10B981',
      footLabel: 'Field Reserve Shortage',
      footVal: `${data.deficit.toLocaleString()} Trauma Kits`
    })
  },
  otherSupplies: {
    title: 'Other Supplies',
    icon: Boxes,
    accentColor: '#818CF8', // Purple / Indigo
    borderClass: 'border-purple',
    iconBgClass: 'icon-bg-purple',
    formatValue: (val) => `${val.toLocaleString()} Units`,
    getMeta: (data) => ({
      badgeText: 'SHELTER & POWER',
      badgeClass: 'badge-info',
      progressLabel: 'Equipment Mobilized',
      progressVal: data.fulfilledPct,
      progressColor: '#818CF8',
      footLabel: 'Gensets & Water Pumps',
      footVal: `${data.fulfilled} / ${data.total}`
    })
  }
};

export default function MetricCard({ type, data }) {
  const config = CARD_CONFIGS[type];
  if (!config || !data) return null;

  const Icon = config.icon;
  const meta = config.getMeta(data);

  return (
    <div className={`metric-card ${config.borderClass}`}>
      {/* Top Header */}
      <div className="metric-header">
        <div className="metric-title-wrap">
          <span className="metric-card-title">{config.title}</span>
          <span className={`badge ${meta.badgeClass}`}>{meta.badgeText}</span>
        </div>
        <div className={`metric-icon-box ${config.iconBgClass}`}>
          <Icon size={20} style={{ color: config.accentColor }} />
        </div>
      </div>

      {/* Main Metric Value */}
      <div className="metric-value-wrap">
        <div className="metric-main-number">
          {config.formatValue(data.total)}
        </div>
        <div className="metric-change-tag">
          <TrendingUp size={12} className="trend-icon" />
          <span>{data.change}</span>
        </div>
      </div>

      {/* Progress Bar & Sub-metric */}
      <div className="metric-progress-wrap">
        <div className="metric-progress-labels">
          <span className="progress-label">{meta.progressLabel}</span>
          <span className="progress-percent" style={{ color: config.accentColor }}>
            {meta.progressVal}%
          </span>
        </div>
        <div className="metric-progress-track">
          <div 
            className="metric-progress-bar"
            style={{ 
              width: `${Math.min(100, Math.max(0, meta.progressVal))}%`,
              backgroundColor: meta.progressColor,
              boxShadow: `0 0 8px ${meta.progressColor}80`
            }}
          ></div>
        </div>
      </div>

      {/* Footer Info / Deficit Details */}
      <div className="metric-card-footer">
        <span className="foot-label">{meta.footLabel}:</span>
        <span className="foot-val">{meta.footVal}</span>
      </div>
    </div>
  );
}
