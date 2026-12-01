import React, { useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart, 
  Pie, 
  Cell,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { 
  BarChart3, 
  PieChart as PieIcon, 
  TrendingUp
} from 'lucide-react';
import { 
  RESOURCE_DISTRIBUTION_SUMMARY, 
  RESOURCE_CATEGORY_PIE, 
  TIMELINE_PREDICTION_CHART 
} from '../data/mockData';
import './ResourceDistributionChart.css';

// Custom dark glass tooltip for Recharts
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="recharts-custom-tooltip">
        <p className="tooltip-label">{label}</p>
        <div className="tooltip-items">
          {payload.map((entry, index) => (
            <div key={`item-${index}`} className="tooltip-item">
              <span className="tooltip-bullet" style={{ backgroundColor: entry.color }}></span>
              <span className="tooltip-name">{entry.name}:</span>
              <span className="tooltip-value mono-val">{entry.value.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export default function ResourceDistributionChart() {
  const [chartView, setChartView] = useState('bar'); // 'bar', 'timeline', 'pie'

  return (
    <div className="card-panel resource-distribution-panel">
      {/* Panel Header */}
      <div className="card-panel-header">
        <div className="card-title-group">
          <BarChart3 size={18} className="text-cyan" />
          <div>
            <h3 className="card-title">Resource Distribution Status</h3>
            <span className="card-subtitle">Supply chain throughput: Target vs Dispatched vs Delivered</span>
          </div>
        </div>

        {/* View toggles */}
        <div className="chart-view-toggle">
          <button 
            className={`toggle-tab-btn ${chartView === 'bar' ? 'active' : ''}`}
            onClick={() => setChartView('bar')}
          >
            <BarChart3 size={13} />
            <span>Category Comparison</span>
          </button>
          <button 
            className={`toggle-tab-btn ${chartView === 'timeline' ? 'active' : ''}`}
            onClick={() => setChartView('timeline')}
          >
            <TrendingUp size={13} />
            <span>Pre-Impact Timeline</span>
          </button>
          <button 
            className={`toggle-tab-btn ${chartView === 'pie' ? 'active' : ''}`}
            onClick={() => setChartView('pie')}
          >
            <PieIcon size={13} />
            <span>Share Distribution</span>
          </button>
        </div>
      </div>

      {/* KPI mini strip */}
      <div className="distribution-kpis">
        <div className="kpi-mini-card">
          <span className="kpi-label">Dispatched Volume</span>
          <span className="kpi-val text-cyan mono-val">74.2%</span>
          <span className="kpi-sub">Across 6 relief corridors</span>
        </div>
        <div className="kpi-mini-card">
          <span className="kpi-label">Delivered to Centers</span>
          <span className="kpi-val text-green mono-val">61.8%</span>
          <span className="kpi-sub">Verified at hub gates</span>
        </div>
        <div className="kpi-mini-card">
          <span className="kpi-label">Supply Chain Gap</span>
          <span className="kpi-val text-orange mono-val">25.8%</span>
          <span className="kpi-sub">Prioritized for T-6h staging</span>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="chart-container-box">
        {chartView === 'bar' && (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart
              data={RESOURCE_DISTRIBUTION_SUMMARY}
              margin={{ top: 20, right: 20, left: -10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.06)" />
              <XAxis 
                dataKey="category" 
                stroke="#64748B" 
                fontSize={11} 
                tickLine={false} 
              />
              <YAxis 
                stroke="#64748B" 
                fontSize={11} 
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} 
                iconType="circle"
              />
              <Bar dataKey="target" name="Demand Target" fill="#64748B" radius={[4, 4, 0, 0]} opacity={0.5} />
              <Bar dataKey="dispatched" name="Dispatched" fill="#00D2FF" radius={[4, 4, 0, 0]} />
              <Bar dataKey="delivered" name="Delivered / Stocked" fill="#10B981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="gap" name="Immediate Deficit" fill="#FF6B00" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}

        {chartView === 'timeline' && (
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart
              data={TIMELINE_PREDICTION_CHART}
              margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
            >
              <defs>
                <linearGradient id="colorDisplaced" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.0}/>
                </linearGradient>
                <linearGradient id="colorWaterDeficit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF6B00" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#FF6B00" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.06)" />
              <XAxis dataKey="time" stroke="#64748B" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} iconType="circle" />
              <Area 
                type="monotone" 
                dataKey="predictedDisplaced" 
                name="Projected Displaced Population" 
                stroke="#38BDF8" 
                fillOpacity={1} 
                fill="url(#colorDisplaced)" 
                strokeWidth={2}
              />
              <Area 
                type="monotone" 
                dataKey="waterDeficit" 
                name="Water Deficit Projection (Liters)" 
                stroke="#FF6B00" 
                fillOpacity={1} 
                fill="url(#colorWaterDeficit)" 
                strokeWidth={2}
              />
              <Line 
                type="monotone" 
                dataKey="actualEvacuated" 
                name="Actual Evacuees Secured" 
                stroke="#10B981" 
                strokeWidth={2}
                dot={{ r: 3, fill: '#10B981' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}

        {chartView === 'pie' && (
          <div className="pie-chart-dual-layout">
            <ResponsiveContainer width="55%" height={300}>
              <PieChart>
                <Pie
                  data={RESOURCE_CATEGORY_PIE}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {RESOURCE_CATEGORY_PIE.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            <div className="pie-legend-custom">
              <span className="legend-custom-title">Resource Category Allocation</span>
              {RESOURCE_CATEGORY_PIE.map((item, idx) => (
                <div key={idx} className="legend-row">
                  <div className="legend-color-dot" style={{ backgroundColor: item.color }}></div>
                  <span className="legend-item-name">{item.name}</span>
                  <span className="legend-item-percent mono-val">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
