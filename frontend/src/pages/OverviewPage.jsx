import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler } from 'chart.js';
import MapView from '../components/MapView';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler);

const API_BASE = process.env.REACT_APP_API_URL || '';

const StatCard = ({ title, value, subtitle, icon, color = 'blue', trend }) => (
  <div className="stat-card animate-fade-in">
    <div className="flex items-start justify-between">
      <div>
        <p className="section-subtitle text-xs">{title}</p>
        <p className={`text-2xl font-bold mt-1 ${
          color === 'blue' ? 'text-primary-600 dark:text-primary-400' :
          color === 'green' ? 'text-emerald-600 dark:text-emerald-400' :
          color === 'red' ? 'text-red-500 dark:text-red-400' :
          'text-purple-600 dark:text-purple-400'
        }`}>
          {value}
        </p>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      <span className="text-2xl">{icon}</span>
    </div>
    {trend && (
      <div className={`text-xs mt-2 font-medium ${trend > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
        {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% vs last week
      </div>
    )}
  </div>
);

export default function OverviewPage() {
  const [demand, setDemand] = useState(null);
  const [eta, setEta] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`${API_BASE}/api/eta/all`).then(r => setEta(r.data)).catch(() => {});
    axios.get(`${API_BASE}/api/alerts`).then(r => setAlerts(r.data.alerts?.slice(0, 3) || [])).catch(() => {});
    fetchDemand();
  }, []);

  const fetchDemand = async () => {
    setLoading(true);
    try {
      const r = await axios.get(`${API_BASE}/api/demand/predict`);
      setDemand(r.data);
    } catch {}
    setLoading(false);
  };

  const chartData = demand ? {
    labels: demand.daily_predictions?.slice(0, 14).map(d => d.day + ' ' + d.date.slice(5)) || [],
    datasets: [{
      label: 'Predicted Orders',
      data: demand.daily_predictions?.slice(0, 14).map(d => d.predicted_orders) || [],
      borderColor: '#2563eb',
      backgroundColor: 'rgba(37,99,235,0.08)',
      fill: true,
      tension: 0.4,
      pointRadius: 3,
      pointBackgroundColor: '#2563eb',
    }]
  } : null;

  const productData = demand ? {
    labels: Object.keys(demand.product_breakdown || {}),
    datasets: [{
      data: Object.values(demand.product_breakdown || {}),
      backgroundColor: ['#2563eb', '#7c3aed', '#059669', '#f59e0b'],
      borderWidth: 0,
    }]
  } : null;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Operations Overview</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Real-time supply chain intelligence</p>
        </div>
        <button onClick={fetchDemand} disabled={loading} className="btn-primary">
          {loading ? '⏳ Updating...' : '🔄 Refresh'}
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Avg Daily Orders" value={demand?.summary?.avg_predicted_daily ?? '—'} icon="📦" color="blue" trend={8} />
        <StatCard title="Active Deliveries" value={eta?.summary?.in_transit ?? '—'} subtitle={`${eta?.summary?.delayed ?? 0} delayed`} icon="🚚" color="green" />
        <StatCard title="Demand Spikes" value={demand?.summary?.spike_days ?? '—'} subtitle="Next 30 days" icon="⚡" color="red" />
        <StatCard title="ML Accuracy" value={demand ? `${demand.model_performance?.accuracy_pct ?? 0}%` : '—'} subtitle={`R² ${demand?.model_performance?.r2_score ?? '—'}`} icon="🤖" color="purple" />
      </div>

      {/* Charts + Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="section-title">14-Day Demand Forecast</h3>
              <p className="section-subtitle text-xs">RandomForest ML predictions</p>
            </div>
            <span className="badge badge-blue">AI Powered</span>
          </div>
          {chartData ? (
            <Line data={chartData} options={{
              responsive: true, maintainAspectRatio: true,
              plugins: { legend: { display: false } },
              scales: { x: { grid: { display: false } }, y: { grid: { color: 'rgba(148,163,184,0.1)' } } }
            }} />
          ) : (
            <div className="h-48 shimmer rounded-xl"></div>
          )}
        </div>

        <div className="card p-5">
          <h3 className="section-title mb-4">Product Mix</h3>
          {productData ? (
            <Doughnut data={productData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } }, cutout: '65%' }} />
          ) : (
            <div className="h-48 shimmer rounded-xl"></div>
          )}
        </div>
      </div>

      {/* Map + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="section-title mb-3">Delivery Network</h3>
          <MapView />
        </div>

        <div className="card p-5">
          <h3 className="section-title mb-3">Recent Alerts</h3>
          <div className="space-y-2">
            {alerts.length === 0 && <p className="text-slate-400 text-sm py-4 text-center">No alerts</p>}
            {alerts.map(a => (
              <div key={a.id} className={`p-3 rounded-xl text-sm alert-${a.severity}`}>
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-semibold text-slate-900 dark:text-white">{a.title}</span>
                  <span className={`badge ${a.severity === 'high' ? 'badge-red' : a.severity === 'medium' ? 'badge-yellow' : 'badge-green'}`}>{a.severity}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">{a.message}</p>
              </div>
            ))}
          </div>
          <a href="/alerts" className="btn-secondary w-full justify-center mt-3 text-xs">View All Alerts →</a>
        </div>
      </div>

      {/* ETA Table */}
      {eta && (
        <div className="card p-5">
          <h3 className="section-title mb-3">Active Deliveries</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-slate-100 dark:border-slate-800">
                  <th className="pb-2 pr-4">ID</th>
                  <th className="pb-2 pr-4">Driver</th>
                  <th className="pb-2 pr-4">Load</th>
                  <th className="pb-2 pr-4">ETA</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {eta.deliveries?.filter(d => d.status !== 'delivered').map(d => (
                  <tr key={d.id}>
                    <td className="py-2 pr-4 font-mono text-xs">{d.id}</td>
                    <td className="py-2 pr-4">{d.driver}</td>
                    <td className="py-2 pr-4 text-slate-500 text-xs">{d.load}</td>
                    <td className="py-2 pr-4 font-semibold">{d.eta_time}</td>
                    <td className="py-2">
                      <span className={`badge ${d.is_delayed ? 'badge-red' : 'badge-green'}`}>
                        {d.is_delayed ? `+${d.delay_minutes}m delay` : 'On time'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}