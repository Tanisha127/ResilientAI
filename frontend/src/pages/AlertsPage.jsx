import React, { useState, useEffect } from 'react';
import axios from 'axios';
const API_BASE = process.env.REACT_APP_API_URL || '';

const ICONS = { demand_spike: '📈', delivery_delay: '🚚', low_stock: '📦', eco_suggestion: '🌱', disruption: '🚧' };

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter === 'unread') params.unread = true;
      else if (filter !== 'all') params.type = filter;
      const r = await axios.get('/api/alerts', { params });
      setAlerts(r.data.alerts || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetch(); }, [filter]);

  const markRead = async (id) => {
    await axios.patch(`/api/alerts/${id}/read`);
    setAlerts(a => a.map(x => x.id === id ? { ...x, read: true } : x));
  };

  const markAllRead = async () => {
    await axios.post('/api/alerts/read-all');
    setAlerts(a => a.map(x => ({ ...x, read: true })));
  };

  const deleteAlert = async (id) => {
    await axios.delete(`/api/alerts/${id}`);
    setAlerts(a => a.filter(x => x.id !== id));
  };

  const unreadCount = alerts.filter(a => !a.read).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Smart Alerts</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{unreadCount} unread • {alerts.length} total</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="btn-secondary text-xs">✅ Mark all read</button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['all','unread','demand_spike','delivery_delay','low_stock','eco_suggestion','disruption'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${filter === f ? 'bg-primary-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'}`}>
            {f === 'all' ? '📋 All' : f === 'unread' ? '🔵 Unread' : `${ICONS[f] || '•'} ${f.replace('_', ' ')}`}
          </button>
        ))}
      </div>

      {/* Alert List */}
      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 shimmer rounded-2xl"></div>)}</div>
      ) : alerts.length === 0 ? (
        <div className="card p-12 text-center">
          <span className="text-4xl block mb-3">✅</span>
          <p className="text-slate-500">No alerts for this filter</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map(a => (
            <div key={a.id} className={`card p-4 alert-${a.severity} ${!a.read ? 'ring-1 ring-primary-200 dark:ring-primary-800' : 'opacity-80'}`}>
              <div className="flex items-start gap-3">
                <span className="text-xl flex-shrink-0 mt-0.5">{ICONS[a.type] || '🔔'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-900 dark:text-white text-sm">{a.title}</span>
                    <span className={`badge ${a.severity === 'high' ? 'badge-red' : a.severity === 'medium' ? 'badge-yellow' : 'badge-green'}`}>{a.severity}</span>
                    {!a.read && <span className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0"></span>}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{a.message}</p>
                  <p className="text-xs text-slate-400 mt-1.5">{new Date(a.timestamp).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {!a.read && (
                    <button onClick={() => markRead(a.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/30 transition-all" title="Mark read">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                  )}
                  <button onClick={() => deleteAlert(a.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all" title="Delete">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
