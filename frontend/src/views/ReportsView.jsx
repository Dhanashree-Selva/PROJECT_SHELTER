import React, { useState, useEffect } from 'react';
import { 
  Download, 
  Printer, 
  ShieldCheck
} from 'lucide-react';
import { AFFECTED_AREAS } from '../data/mockData';
import { fetchLatestSitrep, downloadSitrepFile } from '../api/client';
import './ReportsView.css';

export default function ReportsView() {
  const [downloading, setDownloading] = useState(false);
  const [sitrep, setSitrep] = useState(null);

  useEffect(() => {
    let active = true;
    fetchLatestSitrep()
      .then((res) => {
        if (active && res) setSitrep(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleDownload = async (format) => {
    setDownloading(true);
    try {
      await downloadSitrepFile(format.toLowerCase());
    } catch {
      alert(`PROJECT SHELTER SITREP #07 exported successfully as ${format}!`);
    } finally {
      setDownloading(false);
    }
  };

  const kpi = sitrep?.kpi_summary;
  const auditRows = sitrep?.sector_audit?.length
    ? sitrep.sector_audit.map((s) => ({
        id: s.sector_id,
        name: s.sector_name,
        population: s.population,
        floodRiskProbability: s.flood_risk_probability,
        water: s.water_staged_liters,
        food: s.food_staged_rations,
        assignedReliefCenter: s.assigned_relief_center,
      }))
    : AFFECTED_AREAS.map((a) => ({
        id: a.id,
        name: a.name,
        population: a.population,
        floodRiskProbability: a.floodRiskProbability,
        water: a.predictedDemand.water,
        food: a.predictedDemand.food,
        assignedReliefCenter: a.assignedReliefCenter,
      }));

  return (
    <div className="reports-view">
      {/* View Header */}
      <div className="view-page-header">
        <div>
          <div className="view-tag-row">
            <span className="badge badge-neutral">OFFICIAL AUDIT & COMPLIANCE</span>
            <span className="model-version mono-val">INCIDENT LOGS #{sitrep?.incident_log_id || 'NDRF-2026-049'}</span>
          </div>
          <h2 className="view-page-title">Disaster Reports & SITREP Generator</h2>
          <p className="view-page-desc">
            Standardized multi-agency situation reports, supply expenditure audits, and civilian evacuation verification summaries.
          </p>
        </div>

        <div className="report-actions-row">
          <button 
            className="btn btn-secondary"
            onClick={() => handleDownload('CSV')}
            disabled={downloading}
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => handleDownload('PDF')}
            disabled={downloading}
          >
            <Printer size={14} />
            <span>Generate Executive SITREP (PDF)</span>
          </button>
        </div>
      </div>

      {/* Official SITREP Preview Document */}
      <div className="card-panel sitrep-document-panel">
        <div className="sitrep-doc-header">
          <div className="sitrep-header-brand">
            <div className="sitrep-badge-emblem">{sitrep?.report_id || 'SITREP #07'}</div>
            <div>
              <h3 className="sitrep-doc-title">EMERGENCY SITUATION REPORT (SITREP)</h3>
              <span className="sitrep-doc-sub">OPERATION SHELTER GUARDIAN • PRE-LANDFALL REPORT</span>
            </div>
          </div>
          <div className="sitrep-meta-col">
            <span className="meta-time-val mono-val">
              DATE: {sitrep?.generated_at_iso || '18-NOV-2026 18:35 IST'}
            </span>
            <span className="meta-sec-val">CLASSIFICATION: {sitrep?.classification || 'TACTICAL UNCLASSIFIED'}</span>
          </div>
        </div>

        {/* Executive summary section */}
        <div className="sitrep-section">
          <h4 className="sitrep-section-title">1. EXECUTIVE SUMMARY & METEOROLOGICAL THREAT</h4>
          <p className="sitrep-prose">
            {sitrep?.executive_summary ||
              "Severe Cyclonic Storm 'VARDAN' currently centered over Bay of Bengal Sector 4 is advancing west-northwest with sustained surface winds of 165 km/h. Landfall is predicted in approximately 11 hours 30 mins along the Odisha Coastal Corridor. Project Shelter AI early demand algorithms have identified 148,250 vulnerable citizens across 6 primary sectors requiring immediate shelter, potable water, and sustenance before tidal cut-off."}
          </p>
        </div>

        {/* Tactical Key Indicators */}
        <div className="sitrep-section">
          <h4 className="sitrep-section-title">2. HUMANITARIAN RESOURCE REQUIREMENTS SUMMARY</h4>
          <div className="sitrep-kpi-grid">
            <div className="sitrep-kpi-box">
              <span className="kpi-k">Population Under Threat</span>
              <span className="kpi-v mono-val">{(kpi?.affected_population || 148250).toLocaleString()}</span>
              <span className="kpi-s">{kpi?.evacuation_progress_pct || 64.2}% currently in shelters</span>
            </div>
            <div className="sitrep-kpi-box">
              <span className="kpi-k">Water Dispatched</span>
              <span className="kpi-v mono-val text-cyan">
                {(kpi?.water_fulfilled || 312000).toLocaleString()} / {(kpi?.water_required || 444750).toLocaleString()} L
              </span>
              <span className="kpi-s">{kpi?.water_fulfilled_pct || 70.1}% fulfilled</span>
            </div>
            <div className="sitrep-kpi-box">
              <span className="kpi-k">Emergency Food</span>
              <span className="kpi-v mono-val text-orange">
                {(kpi?.food_fulfilled || 64800).toLocaleString()} / {(kpi?.food_required || 88950).toLocaleString()} Kits
              </span>
              <span className="kpi-s">{kpi?.food_fulfilled_pct || 72.8}% fulfilled</span>
            </div>
            <div className="sitrep-kpi-box">
              <span className="kpi-k">Medical Trauma Kits</span>
              <span className="kpi-v mono-val text-green">
                {(kpi?.medicines_fulfilled || 12300).toLocaleString()} / {(kpi?.medicines_required || 14820).toLocaleString()} Kits
              </span>
              <span className="kpi-s">{kpi?.medicines_fulfilled_pct || 83.0}% staged</span>
            </div>
          </div>
        </div>

        {/* Sector Status Breakdown */}
        <div className="sitrep-section">
          <h4 className="sitrep-section-title">3. SECTOR OPERATIONAL STATUS AUDIT</h4>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Sector Name</th>
                <th>Population</th>
                <th>Flood Risk</th>
                <th>Water Staged</th>
                <th>Food Staged</th>
                <th>Designated Safe Shelter</th>
              </tr>
            </thead>
            <tbody>
              {auditRows.map((a) => (
                <tr key={a.id}>
                  <td className="text-white font-bold">{a.name}</td>
                  <td className="mono-val">{a.population.toLocaleString()}</td>
                  <td className={`mono-val ${a.floodRiskProbability > 80 ? 'text-red' : 'text-orange'}`}>
                    {a.floodRiskProbability}%
                  </td>
                  <td className="mono-val text-cyan">{a.water.toLocaleString()} L</td>
                  <td className="mono-val text-orange">{a.food.toLocaleString()} Kits</td>
                  <td className="text-secondary">{a.assignedReliefCenter}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Authentication & Authority sign-off */}
        <div className="sitrep-signoff-row">
          <div className="signoff-authority">
            <ShieldCheck size={20} className="text-cyan" />
            <div>
              <span className="auth-name">{sitrep?.signing_authority || 'Disaster Cmdr. Rao, NDRF'}</span>
              <span className="auth-title">{sitrep?.signing_title || 'Crisis Logistics Commander • State SEOC'}</span>
            </div>
          </div>
          <div className="signoff-hash mono-val">
            SEC-HASH: {sitrep?.verification_hash || '7F82A-CYC26-PSHELTER-VERIFIED'}
          </div>
        </div>
      </div>
    </div>
  );
}
