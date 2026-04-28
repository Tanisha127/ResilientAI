import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || '';

const DISRUPTION_TYPES = ['traffic_jam','road_block','weather','accident'];
const LOCATIONS = ['Hub-North','Hub-South','Hub-East','Hub-West','Zone-A','Zone-B','Warehouse-A'];
const SEVERITIES = ['low','medium','high'];

export default function SimulationPage() {
  const [disruption, setDisruption] = useState({ type: 'traffic_jam', location: 'Hub-North', severity: 'medium' });
  const [spike, setSpike] = useState({ region: 'North', product: 'Electronics', multiplier: 1.5 });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState([]);
  const [error, setError] = useState('');

  const fetchActive = () => {
    axios.get(`${API_BASE}/api/simulate/active`).then(r => setActive(r.data.simulations || [])).catch(() => {});
  };

  useEffect(() => { fetchActive(); }, []);

  const runDisruption = async () => {
    setLoading(true);
    setError('');
    try {
      const r = await axios.post(`${API_BASE}/api/simulate/disruption`, disruption);
      setResults(prev => [{ ...r.data.simulation, _type: 'disruption', alternatives: r.data.recommendations }, ...prev]);
      fetchActive();
    } catch (e) {
      setError('Simulation failed. Backend may be waking up — wait 30 seconds and try again.');
    }
    setLoading(false);
  };

  const runSpike = async () => {
    setLoading(true);
    setError('');
    try {
      const r = await axios.post(`${API_BASE}/api/simulate/demand-spike`, spike);
      setResults(prev => [{ ...r.data.spike, _type: 'spike' }, ...prev]);
    } catch (e) {
      setError('Spike simulation failed. Try again.');
    }
    setLoading(false);
  };

  const clearAll = async () => {
    try {
      await axios.delete(`${API_BASE}/api/simulate/clear`);
      setActive([]);
      setResults([]);
    } catch {}
  };

  const severityColor = { low: 'badge-green', medium: 'badge-yellow', high: 'badge-red' };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Disruption Simulator</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Test resilience of your supply chain</p>
        </div>
        {active.length > 0 && (
          <button onClick={clearAll} className="btn-danger">🗑️ Clear All ({active.length})</button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl p-4 text-red-700 dark:text-red-400 text-sm">
          ⚠️ {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Disruption Panel */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">🚧</span>
            <h3 className="section-title">Route Disruption</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Disruption Type</label>
              <select value={disruption.type} onChange={e => setDisruption(d => ({ ...d, type: e.target.value }))} className="input-field">
                {DISRUPTION_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ').toUpperCase()}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Location</label>
              <select value={disruption.location} onChange={e => setDisruption(d => ({ ...d, location: e.target.value }))} className="input-field">
                {LOCATIONS.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Severity</label>
              <div className="grid grid-cols-3 gap-2">
                {SEVERITIES.map(s => (
                  <button key={s} onClick={() => setDisruption(d => ({ ...d, severity: s }))}
                    className={`py-2 rounded-xl text-sm font-medium capitalize transition-all border ${disruption.severity === s
                      ? s === 'low' ? 'bg-emerald-100 border-emerald-400 text-emerald-700 dark:bg-emerald-900/40'
                        : s === 'medium' ? 'bg-amber-100 border-amber-400 text-amber-700 dark:bg-amber-900/40'
                        : 'bg-red-100 border-red-400 text-red-700 dark:bg-red-900/40'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button onClick={runDisruption} disabled={loading} className="btn-primary w-full justify-center mt-4">
            {loading ? '⏳ Simulating...' : '⚡ Run Disruption'}
          </button>
        </div>

        {/* Demand Spike Panel */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">📈</span>
            <h3 className="section-title">Demand Spike</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Region</label>
              <select value={spike.region} onChange={e => setSpike(s => ({ ...s, region: e.target.value }))} className="input-field">
                {['North','South','East','West'].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Product Category</label>
              <select value={spike.product} onChange={e => setSpike(s => ({ ...s, product: e.target.value }))} className="input-field">
                {['Electronics','Clothing','Food','Medicine'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Demand Multiplier: <span className="text-primary-600 font-bold">{spike.multiplier}x</span>
                <span className="text-emerald-600 ml-2">(+{Math.round((spike.multiplier - 1) * 100)}%)</span>
              </label>
              <input type="range" min="1.1" max="3.0" step="0.1" value={spike.multiplier}
                onChange={e => setSpike(s => ({ ...s, multiplier: parseFloat(e.target.value) }))}
                className="w-full accent-primary-600" />
              <div className="flex justify-between text-xs text-slate-400 mt-1">
                <span>1.1x (+10%)</span><span>3.0x (+200%)</span>
              </div>
            </div>
          </div>
          <button onClick={runSpike} disabled={loading} className="btn-primary w-full justify-center mt-4">
            {loading ? '⏳ Simulating...' : '📈 Simulate Spike'}
          </button>
        </div>
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-4">
          <h3 className="section-title">Simulation Results</h3>
          {results.map((r, i) => (
            <div key={i} className={`card p-5 border-l-4 ${r.severity === 'high' || r.multiplier >= 2 ? 'border-red-500' : r.severity === 'medium' ? 'border-amber-500' : 'border-emerald-500'}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-lg">{r._type === 'disruption' ? '🚧' : '📈'}</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {r._type === 'disruption'
                      ? `${r.type?.replace('_', ' ').toUpperCase()} at ${r.location}`
                      : `Demand Spike: ${r.product} in ${r.region}`}
                  </span>
                  {r.severity && <span className={`badge ${severityColor[r.severity]}`}>{r.severity}</span>}
                </div>
                <span className="text-xs text-slate-400">{new Date(r.timestamp).toLocaleTimeString()}</span>
              </div>

              {r._type === 'disruption' && r.impact && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                  {[
                    { label: 'Delay', value: `+${r.impact.delay_minutes} min` },
                    { label: 'Cost ↑', value: `+${r.impact.cost_increase_pct}%` },
                    { label: 'Affected', value: `${r.impact.affected_deliveries} deliveries` },
                    { label: 'CO₂ ↑', value: `+${r.impact.carbon_increase_pct}%` },
                  ].map(s => (
                    <div key={s.label} className="text-center p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <p className="font-bold text-red-600 text-sm">{s.value}</p>
                      <p className="text-xs text-slate-500">{s.label}</p>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">💡 Recommendations:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {(r.alternatives || r.recommendations || []).map((alt, j) => (
                    <div key={j} className={`flex items-start gap-2 p-2.5 rounded-xl text-xs border ${
                      alt.priority === 'high' ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20'
                      : alt.priority === 'medium' ? 'border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'}`}>
                      <span>{alt.priority === 'high' ? '🔴' : alt.priority === 'medium' ? '🟡' : '🟢'}</span>
                      <div>
                        <span className="text-slate-800 dark:text-slate-200">{alt.description || alt.action}</span>
                        {alt.eta_impact && <div className="text-slate-400 mt-0.5">ETA: {alt.eta_impact} • Cost: {alt.cost_impact}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}