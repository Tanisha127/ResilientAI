import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const API_BASE = process.env.REACT_APP_API_URL || '';

const VEHICLES = [
  { type: 'truck', label: '🚚 Diesel Truck', factor: 0.27, color: '#ef4444' },
  { type: 'van', label: '🚐 Petrol Van', factor: 0.15, color: '#f59e0b' },
  { type: 'electric', label: '⚡ Electric Van', factor: 0.05, color: '#10b981' },
  { type: 'cargo_bike', label: '🚲 Cargo Bike', factor: 0.00, color: '#2563eb' },
];

export default function SustainabilityPage() {
  const [etaData, setEtaData] = useState(null);
  const [selected, setSelected] = useState('truck');

  useEffect(() => {
    axios.get(`${API_BASE}/api/eta/all`).then(r => setEtaData(r.data)).catch(() => {});
  }, []);

  const deliveries = etaData?.deliveries || [];
  const totalDist = deliveries.reduce((s, d) => s + d.distance_km, 0);
  const currentCO2 = deliveries.reduce((s, d) => s + d.carbon_kg, 0).toFixed(2);
  const sel = VEHICLES.find(v => v.type === selected);
  const altCO2 = (totalDist * (sel?.factor || 0.27)).toFixed(2);
  const saving = (currentCO2 - altCO2).toFixed(2);

  const barData = {
    labels: VEHICLES.map(v => v.label),
    datasets: [{
      label: 'CO₂ Emissions (kg)',
      data: VEHICLES.map(v => (totalDist * v.factor).toFixed(2)),
      backgroundColor: VEHICLES.map(v => v.color + 'cc'),
      borderColor: VEHICLES.map(v => v.color),
      borderWidth: 1,
      borderRadius: 6,
    }]
  };

  const donutData = {
    labels: ['Current (Truck)', 'Electric', 'Saved'],
    datasets: [{
      data: [currentCO2, altCO2, Math.max(0, saving)],
      backgroundColor: ['#ef4444cc','#10b981cc','#2563ebcc'],
      borderWidth: 0,
    }]
  };

  const tips = [
    { icon: '⚡', tip: 'Switch short-haul deliveries (<20km) to electric vans', saving: '81%', badge: 'High Impact' },
    { icon: '🚲', tip: 'Use cargo bikes for last-mile urban deliveries', saving: '100%', badge: 'Zero Emission' },
    { icon: '🔄', tip: 'Consolidate multiple deliveries into single routes', saving: '35%', badge: 'Medium Impact' },
    { icon: '🌙', tip: 'Schedule off-peak deliveries to reduce idle time', saving: '20%', badge: 'Low Impact' },
    { icon: '📦', tip: 'Optimize load capacity — avoid half-empty trucks', saving: '25%', badge: 'Medium Impact' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Sustainability Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Carbon footprint tracking & eco-route suggestions</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Current CO₂', value: `${currentCO2} kg`, icon: '💨', color: 'red', sub: 'All deliveries' },
          { label: 'Electric CO₂', value: `${(totalDist * 0.05).toFixed(2)} kg`, icon: '⚡', color: 'green', sub: 'If all electric' },
          { label: 'Potential Saving', value: `${(currentCO2 - totalDist * 0.05).toFixed(2)} kg`, icon: '🌱', color: 'green', sub: 'vs current fleet' },
          { label: 'Total Distance', value: `${totalDist} km`, icon: '📍', color: 'blue', sub: 'Active routes' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <span className="text-2xl">{s.icon}</span>
            <p className={`text-xl font-bold ${s.color === 'red' ? 'text-red-500' : s.color === 'green' ? 'text-emerald-600' : 'text-primary-600'} dark:${s.color === 'red' ? 'text-red-400' : s.color === 'green' ? 'text-emerald-400' : 'text-primary-400'}`}>{s.value}</p>
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className="text-xs text-slate-400">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="section-title mb-4">CO₂ by Vehicle Type</h3>
          <Bar data={barData} options={{
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { x: { grid: { display: false } }, y: { grid: { color: 'rgba(148,163,184,0.1)' }, title: { display: true, text: 'kg CO₂' } } }
          }} />
        </div>

        <div className="card p-5">
          <h3 className="section-title mb-2">Emission Breakdown</h3>
          <Doughnut data={donutData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } }, cutout: '60%' }} />
        </div>
      </div>

      {/* Vehicle Comparison */}
      <div className="card p-5">
        <h3 className="section-title mb-4">Vehicle Comparison Tool</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {VEHICLES.map(v => (
            <button key={v.type} onClick={() => setSelected(v.type)}
              className={`p-3 rounded-xl border text-center transition-all ${selected === v.type ? 'ring-2 ring-primary-400' : 'border-slate-200 dark:border-slate-700'}`}
              style={{ borderColor: selected === v.type ? v.color : undefined, background: selected === v.type ? v.color + '15' : undefined }}>
              <p className="text-lg">{v.label.split(' ')[0]}</p>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-1">{v.label.split(' ').slice(1).join(' ')}</p>
              <p className="text-xs text-slate-400">{v.factor} kg/km</p>
            </button>
          ))}
        </div>
        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Switching to <strong className="text-primary-600">{sel?.label}</strong> for all deliveries:
            <span className="ml-2">Total CO₂: <strong>{altCO2} kg</strong></span>
            {saving > 0 && <span className="ml-2 text-emerald-600 font-bold">→ Save {saving} kg CO₂ ({Math.round((saving/currentCO2)*100)}%)</span>}
            {saving <= 0 && <span className="ml-2 text-slate-400">(current selection)</span>}
          </p>
        </div>
      </div>

      {/* Eco Tips */}
      <div className="card p-5">
        <h3 className="section-title mb-4">🌿 Eco-Optimization Tips</h3>
        <div className="space-y-3">
          {tips.map((t, i) => (
            <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900">
              <span className="text-2xl flex-shrink-0">{t.icon}</span>
              <div className="flex-1">
                <p className="text-sm text-slate-800 dark:text-slate-200">{t.tip}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-emerald-600 font-bold text-sm">-{t.saving}</p>
                <span className="badge badge-green text-xs">{t.badge}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
