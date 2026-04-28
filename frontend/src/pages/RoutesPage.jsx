import React, { useState } from 'react';
import axios from 'axios';
import MapView from '../components/MapView';

const API_BASE = process.env.REACT_APP_API_URL || '';

const WAREHOUSES = ['Warehouse-A', 'Warehouse-B'];
const DELIVERIES_LIST = ['Delivery-1','Delivery-2','Delivery-3','Delivery-4','Delivery-5','Delivery-6','Delivery-7','Delivery-8','Delivery-9','Delivery-10'];
const VEHICLES = [
  { value: 'truck', label: '🚚 Truck', co2: '0.27 kg/km' },
  { value: 'van', label: '🚐 Van', co2: '0.15 kg/km' },
  { value: 'electric', label: '⚡ Electric', co2: '0.05 kg/km' }
];

export default function RoutesPage() {
  const [warehouse, setWarehouse] = useState('Warehouse-A');
  const [vehicle, setVehicle] = useState('truck');
  const [selected, setSelected] = useState(['Delivery-1', 'Delivery-3', 'Delivery-5']);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [blocked, setBlocked] = useState([]);
  const [error, setError] = useState('');

  const optimize = async () => {
    setLoading(true);
    setError('');
    try {
      const r = await axios.post(`${API_BASE}/api/routes/optimize`, {
        warehouse, vehicleType: vehicle, destinations: selected
      });
      setResult(r.data);
    } catch (e) {
      setError('Route optimization failed. Backend may be waking up — try again in 30 seconds.');
    }
    setLoading(false);
  };

  const blockRoute = async (from, to) => {
    try {
      await axios.post(`${API_BASE}/api/routes/block`, { from, to });
      setBlocked(b => [...b, `${from}-${to}`]);
    } catch {}
  };

  const clearBlocks = async () => {
    try {
      await axios.post(`${API_BASE}/api/routes/unblock`);
      setBlocked([]);
      setResult(null);
    } catch {}
  };

  const toggleDestination = (d) => {
    setSelected(s => s.includes(d) ? s.filter(x => x !== d) : [...s, d]);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Route Optimizer</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Dijkstra shortest path algorithm with traffic weights</p>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl p-4 text-red-700 dark:text-red-400 text-sm">
          ⚠️ {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Config Panel */}
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="section-title mb-4">Configuration</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">Warehouse Origin</label>
                <select value={warehouse} onChange={e => setWarehouse(e.target.value)} className="input-field">
                  {WAREHOUSES.map(w => <option key={w}>{w}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">Vehicle Type</label>
                <div className="space-y-2">
                  {VEHICLES.map(v => (
                    <label key={v.value} className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${vehicle === v.value ? 'border-primary-400 bg-primary-50 dark:bg-primary-950/30' : 'border-slate-200 dark:border-slate-700'}`}>
                      <span className="flex items-center gap-2 text-sm">
                        <input type="radio" value={v.value} checked={vehicle === v.value} onChange={() => setVehicle(v.value)} />
                        {v.label}
                      </span>
                      <span className="text-xs text-slate-500">{v.co2}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">Destinations ({selected.length})</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {DELIVERIES_LIST.map(d => (
                    <label key={d} className={`flex items-center gap-1.5 p-2 rounded-lg border text-xs cursor-pointer transition-all ${selected.includes(d) ? 'border-primary-400 bg-primary-50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-300' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                      <input type="checkbox" checked={selected.includes(d)} onChange={() => toggleDestination(d)} />
                      {d}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={optimize} disabled={loading || selected.length === 0} className="btn-primary flex-1 justify-center">
                {loading ? '⏳ Optimizing...' : '🗺️ Optimize Routes'}
              </button>
              {blocked.length > 0 && (
                <button onClick={clearBlocks} className="btn-danger">Clear</button>
              )}
            </div>
          </div>

          {/* Block Routes */}
          <div className="card p-5">
            <h3 className="section-title mb-3">🚧 Simulate Blockage</h3>
            <div className="space-y-2">
              {[['Hub-North','Zone-A'],['Hub-East','Zone-E'],['Hub-South','Zone-C']].map(([f, t]) => (
                <button key={`${f}-${t}`} onClick={() => blockRoute(f, t)}
                  disabled={blocked.includes(`${f}-${t}`)}
                  className={`w-full text-left p-2.5 rounded-xl text-xs border transition-all ${blocked.includes(`${f}-${t}`) ? 'bg-red-50 border-red-200 text-red-600 dark:bg-red-950/30 dark:border-red-800' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
                  {blocked.includes(`${f}-${t}`) ? '🔴 BLOCKED: ' : '🟡 Block: '}{f} → {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Map + Results */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-4" style={{ height: 350 }}>
            <MapView routes={result?.routes || []} blockedEdges={blocked} />
          </div>

          {result && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Routes', value: result.summary.total_routes },
                  { label: 'Total Distance', value: `${result.summary.total_distance_km} km` },
                  { label: 'Total CO₂', value: `${result.summary.total_carbon_kg} kg` },
                  { label: 'Eco Saving', value: `${result.summary.eco_saving_kg} kg` },
                ].map(s => (
                  <div key={s.label} className="stat-card text-center">
                    <p className="text-lg font-bold text-primary-600 dark:text-primary-400">{s.value}</p>
                    <p className="text-xs text-slate-500">{s.label}</p>
                  </div>
                ))}
              </div>

              <div className="card p-5">
                <h3 className="section-title mb-3">Optimized Routes</h3>
                <div className="space-y-3">
                  {result.routes.map((r, i) => (
                    <div key={i} className={`p-4 rounded-xl border ${r.status === 'no_route' ? 'border-red-200 bg-red-50 dark:bg-red-950/20' : 'border-slate-200 dark:border-slate-800'}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`badge ${r.status === 'no_route' ? 'badge-red' : r.is_eco_friendly ? 'badge-green' : 'badge-blue'}`}>
                            {r.status === 'no_route' ? '❌ No route' : r.is_eco_friendly ? '🌱 Eco' : '✅ Optimized'}
                          </span>
                          <span className="font-semibold text-sm text-slate-900 dark:text-white">{r.destination}</span>
                        </div>
                        <div className="text-right text-xs text-slate-500">
                          <span>{r.distance_km} km</span>
                          <span className="mx-2">•</span>
                          <span>{r.eta?.minutes} min</span>
                          <span className="mx-2">•</span>
                          <span>{r.carbon_kg} kg CO₂</span>
                        </div>
                      </div>
                      {r.path.length > 0 && (
                        <div className="flex flex-wrap gap-1 text-xs">
                          {r.path.map((node, j) => (
                            <span key={j} className="flex items-center gap-1">
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">{node}</span>
                              {j < r.path.length - 1 && <span className="text-slate-400">→</span>}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}