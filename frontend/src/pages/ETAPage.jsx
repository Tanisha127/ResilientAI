import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || '';

export default function ETAPage() {
  const [data, setData] = useState(null);
  const [traffic, setTraffic] = useState(1.0);
  const [disruption, setDisruption] = useState(1.0);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  const fetchETA = async () => {
    setLoading(true);
    setError('');
    try {
      const r = await axios.get(`${API_BASE}/api/eta/all`);
      setData(r.data);
      setTraffic(r.data.traffic_multiplier ?? 1.0);
      setDisruption(r.data.disruption_multiplier ?? 1.0);
    } catch {
      setError('Failed to load ETA data. Backend may be waking up — try again in 30 seconds.');
    }
    setLoading(false);
  };

  useEffect(() => { fetchETA(); }, []);

  const updateTraffic = async () => {
    setUpdating(true);
    try {
      await axios.post(`${API_BASE}/api/eta/update-traffic`, { multiplier: traffic, disruption });
      await fetchETA();
    } catch {}
    setUpdating(false);
  };

  const statusBadge = (s) => {
    const map = { 'in-transit': 'badge-blue', 'pending': 'badge-yellow', 'delivered': 'badge-green' };
    return map[s] || 'badge-gray';
  };

  const effectiveFactor = (traffic * disruption).toFixed(2);
  const trafficLabel = effectiveFactor <= 1.1 ? '🟢 Clear' : effectiveFactor <= 1.5 ? '🟡 Moderate' : '🔴 Heavy';

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">ETA Tracker</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Dynamic arrival predictions with traffic & disruption factors</p>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl p-4 text-red-700 dark:text-red-400 text-sm">
          ⚠️ {error}
          <button onClick={fetchETA} className="ml-3 underline font-medium">Retry</button>
        </div>
      )}

      {/* Traffic Controls */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">Traffic Conditions</h3>
          <span className="text-sm font-medium">{trafficLabel} — {effectiveFactor}x factor</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
              Traffic Multiplier: <span className="text-primary-600 font-bold">{traffic}x</span>
            </label>
            <input type="range" min="0.8" max="3.0" step="0.1" value={traffic}
              onChange={e => setTraffic(parseFloat(e.target.value))}
              className="w-full accent-primary-600" />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>0.8x (fast)</span><span>3.0x (gridlock)</span>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
              Disruption Factor: <span className="text-red-500 font-bold">{disruption}x</span>
            </label>
            <input type="range" min="1.0" max="3.0" step="0.1" value={disruption}
              onChange={e => setDisruption(parseFloat(e.target.value))}
              className="w-full accent-red-500" />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>1.0x (none)</span><span>3.0x (severe)</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={updateTraffic} disabled={updating} className="btn-primary">
            {updating ? '⏳ Updating...' : '🔄 Apply Conditions'}
          </button>
          <button onClick={() => { setTraffic(1.0); setDisruption(1.0); }} className="btn-secondary">Reset Normal</button>
        </div>
      </div>

      {/* Summary Stats */}
      {data?.summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Deliveries', value: data.summary.total, icon: '📦', color: 'text-primary-600 dark:text-primary-400' },
            { label: 'In Transit', value: data.summary.in_transit, icon: '🚚', color: 'text-primary-600 dark:text-primary-400' },
            { label: 'Delayed', value: data.summary.delayed, icon: '⚠️', color: data.summary.delayed > 0 ? 'text-red-500' : 'text-emerald-600' },
            { label: 'Avg ETA', value: `${data.summary.avg_eta_minutes} min`, icon: '⏱️', color: 'text-purple-600 dark:text-purple-400' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <span className="text-2xl">{s.icon}</span>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Delivery Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-36 shimmer rounded-2xl"></div>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data?.deliveries?.map(d => (
            <div key={d.id} className={`card p-5 ${d.is_delayed ? 'border-red-200 dark:border-red-800' : ''}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 dark:text-white">{d.id}</span>
                    <span className={`badge ${statusBadge(d.status)}`}>{d.status}</span>
                    {d.is_delayed && <span className="badge badge-red">+{d.delay_minutes}m delay</span>}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{d.driver} • {d.load}</p>
                </div>
                <div className="text-right">
                  <p className={`text-2xl font-bold ${d.is_delayed ? 'text-red-500' : 'text-emerald-600'}`}>{d.eta_time}</p>
                  <p className="text-xs text-slate-400">{d.eta_minutes} min</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="text-center p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <p className="font-semibold text-slate-700 dark:text-slate-300">{d.distance_km} km</p>
                  <p className="text-slate-400">Distance</p>
                </div>
                <div className="text-center p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <p className="font-semibold text-slate-700 dark:text-slate-300">{d.traffic_factor}x</p>
                  <p className="text-slate-400">Traffic</p>
                </div>
                <div className="text-center p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <p className="font-semibold text-slate-700 dark:text-slate-300">{d.carbon_kg} kg</p>
                  <p className="text-slate-400">CO₂</p>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                <span>📍</span>
                <span>{d.zone} → {d.destination}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}