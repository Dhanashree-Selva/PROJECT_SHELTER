import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Warehouse,
  ArrowDownToLine
} from 'lucide-react';
import { SUPPLY_INVENTORY_HUBS } from '../data/mockData';
import { fetchSupplyInventory, requestInventoryTransfer } from '../api/client';
import './SupplyInventory.css';

const DEFAULT_HUB_IDS = ['HUB-CENTRAL', 'HUB-COASTAL', 'HUB-NAVAL'];

export default function SupplyInventory() {
  const [hubs, setHubs] = useState(
    SUPPLY_INVENTORY_HUBS.map((h, i) => ({ ...h, hubId: DEFAULT_HUB_IDS[i] || `HUB-${i}` }))
  );
  const [selectedHubIndex, setSelectedHubIndex] = useState(0);
  const [reorderedMap, setReorderedMap] = useState({});

  useEffect(() => {
    let active = true;
    fetchSupplyInventory()
      .then((res) => {
        if (!active || !res?.hubs?.length) return;
        setHubs(
          res.hubs.map((h) => ({
            hubId: h.hub_id,
            hubName: h.hub_name,
            capacityLvl: h.capacity_lvl,
            status: h.status,
            items: h.items.map((it) => ({
              name: it.name,
              onHand: it.on_hand,
              minSafety: it.min_safety,
              status: it.status,
              pct: it.pct,
              reorderRequested: it.reorder_requested,
            })),
          }))
        );
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, []);

  const activeHub = hubs[selectedHubIndex] || hubs[0];

  const handleTriggerReorder = async (itemName) => {
    const key = `${activeHub.hubId}:${itemName}`;
    setReorderedMap((prev) => ({
      ...prev,
      [key]: true,
    }));
    try {
      await requestInventoryTransfer({
        hub_id: activeHub.hubId,
        item_name: itemName,
        requested_units: 50000,
      });
    } catch {
      // Optimistic local state preserved
    }
  };

  return (
    <div className="card-panel supply-inventory-panel">
      {/* Header */}
      <div className="card-panel-header">
        <div className="card-title-group">
          <Warehouse size={18} className="text-cyan" />
          <div>
            <h3 className="card-title">Strategic Supply Inventory</h3>
            <span className="card-subtitle">Regional reserve depot stock levels & critical refill thresholds</span>
          </div>
        </div>

        {/* Hub Selector tabs */}
        <div className="hub-selector-pills">
          {hubs.map((hub, idx) => (
            <button
              key={hub.hubId || idx}
              className={`hub-pill ${selectedHubIndex === idx ? 'active' : ''}`}
              onClick={() => setSelectedHubIndex(idx)}
            >
              <span>{hub.hubName.split(' ')[0]} Hub</span>
              <span className="hub-capacity-tag">{hub.capacityLvl}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Active Hub Summary Bar */}
      <div className="active-hub-banner">
        <div className="hub-info-col">
          <span className="hub-fullname">{activeHub.hubName}</span>
          <span className="hub-operational-status">
            Operational Readiness: <strong className="text-green">{activeHub.status}</strong>
          </span>
        </div>
        <div className="hub-stock-metric">
          <span className="stock-fill-label">Depot Storage Capacity:</span>
          <span className="stock-fill-val mono-val text-cyan">{activeHub.capacityLvl}</span>
        </div>
      </div>

      {/* Item Inventory Table */}
      <div className="inventory-table-wrap">
        <table className="inventory-table">
          <thead>
            <tr>
              <th>Supply Item</th>
              <th>Current Stock</th>
              <th>Safety Buffer</th>
              <th>Buffer Fill Ratio</th>
              <th>Status</th>
              <th>Replenishment</th>
            </tr>
          </thead>
          <tbody>
            {activeHub.items.map((item, idx) => {
              const key = `${activeHub.hubId}:${item.name}`;
              const isReordered = Boolean(reorderedMap[key] || item.reorderRequested);

              return (
                <tr key={idx} className="inventory-row">
                  <td>
                    <div className="item-name-cell">
                      <Boxes size={14} className="text-muted" />
                      <span className="item-title">{item.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="mono-val text-white item-qty">{item.onHand}</span>
                  </td>
                  <td>
                    <span className="mono-val text-muted item-safety">{item.minSafety}</span>
                  </td>
                  <td>
                    <div className="inventory-progress-cell">
                      <div className="progress-num-row">
                        <span className="mono-val">{item.pct}%</span>
                      </div>
                      <div className="mini-progress-track">
                        <div
                          className="mini-progress-fill"
                          style={{
                            width: `${item.pct}%`,
                            backgroundColor: item.pct < 50 ? '#EF4444' : item.pct < 75 ? '#FF6B00' : '#10B981'
                          }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${item.status === 'Critical' ? 'badge-critical' :
                        item.status === 'Low Stock' ? 'badge-warning' : 'badge-success'
                      }`}>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`btn-reorder ${isReordered ? 'reordered' : ''}`}
                      onClick={() => handleTriggerReorder(item.name)}
                      disabled={isReordered}
                      title="Request emergency stock transfer"
                    >
                      <ArrowDownToLine size={12} />
                      <span>{isReordered ? 'Transfer Requested' : 'Reorder / Transfer'}</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
