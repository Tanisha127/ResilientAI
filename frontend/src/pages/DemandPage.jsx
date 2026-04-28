import React, { useState } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const API_BASE = process.env.REACT_APP_API_URL || '';

export default function DemandPage() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const predict = async () => {
    setLoading(true);
    setError('');
    setData(null);
    try {
      const res = await axios.get(`${API_BASE}/api/demand/predict`);
      if (res.data && res.data.success) {
        setData(res.data);
      } else {
        setError('Prediction returned no data. Try again.');
      }
    } catch (err) {
      setError('Failed to connect to backend. Make sure Render is awake (visit /api/health first).');
    } finally {
      setLoading(false);
    }
  };

  // Chart: Daily predictions
  const dailyChartData = data?.daily_predictions ? {
    labels: data.daily_predictions.map(d => `${d.day} ${d.date.slice(5)}`),
    datasets: [{
      label: 'Predicted Orders',
      data: data.daily_predictions.map(d => d.predicted_orders),
      borderColor: '#2563eb',
      backgroundColor: 'rgba(37,99,235,0.08)',
      fill: true,
      tension: 0.4,
      pointRadius: 3,
      pointHoverRadius: 6,
    }]
  } : null;

  // Chart: Historical vs Predicted weekly
  const weeklyChartData = data?.weekly_trends ? {
    labels: [
      ...data.weekly_trends.historical.map(w => 'H ' + w.week.slice(5)),
      ...data.weekly_trends.predicted.map(w => 'P ' + w.week.slice(5)),
    ],
    datasets: [
      {
        label: 'Historical (weekly)',
        data: [...data.weekly_trends.historical.map(w => w.orders), ...data.weekly_trends.predicted.map(() => null)],
        backgroundColor: 'rgba(37,99,235,0.6)',
      },
      {
        label: 'Predicted (weekly)',
        data: [...data.weekly_trends.historical.map(() => null), ...data.weekly_trends.predicted.map(w => w.orders)],
        backgroundColor: 'rgba(16,185,129,0.6)',
      }
    ]
  } : null;

  const chartOptions = {
    responsive: true,
    plugins: { legend: { position: 'top' } },
    scales: { y: { beginAtZero: false } }
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="section-title">Demand Prediction</h2>
          <p className="section-subtitle">AI-powered 30-day demand forecast using RandomForest ML</p>
        </div>
        <button onClick={predict} disabled={loading} className="btn-primary">
          {loading ? (
            <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> Predicting...</>
          ) : (
            <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg> Predict Demand</>
          )}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl p-4 text-red-700 dark:text-red-400 text-sm">
          ⚠️ {error}
        </div>
      )}

      {/* Initial state */}
      {!data && !loading && !error && (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Ready to Predict</h3>
          <p className="text-slate-500 text-sm mb-6">Click "Predict Demand" to run the ML model on your order data</p>
          <button onClick={predict} className="btn-primary mx-auto">Run Prediction</button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="card p-12 text-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400 font-medium">Training RandomForest model...</p>
          <p className="text-slate-400 text-sm mt-1">This may take 10–20 seconds</p>
        </div>
      )}

      {/* Results */}
      {data && (
        <>
          {/* Model Performance KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Model Accuracy', value: `${data.model_performance?.accuracy_pct ?? 0}%`, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/40' },
              { label: 'Avg Daily Orders', value: data.summary?.avg_predicted_daily ?? '—', color: 'text-primary-600', bg: 'bg-primary-50 dark:bg-primary-950/40' },
              { label: 'Peak Day Orders', value: data.summary?.max_predicted_daily ?? '—', color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/40' },
              { label: 'Spike Days Detected', value: data.summary?.spike_days ?? 0, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/40' },
            ].map(({ label, value, color, bg }) => (
              <div key={label} className={`card p-4 ${bg}`}>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">{label}</p>
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
              </div>
            ))}
          </div>

          {/* Daily Forecast Chart */}
          {dailyChartData && (
            <div className="card p-6">
              <h3 className="section-title mb-4">30-Day Daily Forecast</h3>
              <Line data={dailyChartData} options={chartOptions} />
            </div>
          )}

          {/* Weekly Chart */}
          {weeklyChartData && (
            <div className="card p-6">
              <h3 className="section-title mb-4">Historical vs Predicted (Weekly)</h3>
              <Bar data={weeklyChartData} options={chartOptions} />
            </div>
          )}

          {/* Demand Spikes */}
          {data.demand_spikes?.length > 0 && (
            <div className="card p-6">
              <h3 className="section-title mb-4 text-red-600">⚡ Demand Spike Alerts</h3>
              <div className="space-y-2">
                {data.demand_spikes.map((spike, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/30 rounded-xl border border-red-100 dark:border-red-900">
                    <div>
                      <p className="font-semibold text-sm text-slate-900 dark:text-white">{spike.date}</p>
                      <p className="text-xs text-slate-500">{spike.predicted_orders} orders expected</p>
                    </div>
                    <span className="badge badge-red">{spike.spike_factor}x avg</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Product Breakdown */}
          {data.product_breakdown && (
            <div className="card p-6">
              <h3 className="section-title mb-4">Product Breakdown (avg daily)</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {Object.entries(data.product_breakdown).map(([product, count]) => (
                  <div key={product} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-center">
                    <p className="text-lg font-bold text-primary-600">{count}</p>
                    <p className="text-xs text-slate-500 mt-1">{product}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}