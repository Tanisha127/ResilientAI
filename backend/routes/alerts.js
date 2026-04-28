import express from 'express';

const router = express.Router();

let alerts = [
  { id: '1', type: 'demand_spike', severity: 'high', title: 'Demand Spike Detected', message: 'Electronics demand up 45% in North region. Consider restocking WH-A.', timestamp: new Date(Date.now() - 3600000).toISOString(), read: false },
  { id: '2', type: 'delivery_delay', severity: 'medium', title: 'Delivery Delay Warning', message: 'Route via Hub-North showing 20 min delay. Traffic congestion reported.', timestamp: new Date(Date.now() - 1800000).toISOString(), read: false },
  { id: '3', type: 'low_stock', severity: 'high', title: 'Low Stock Alert', message: 'Medicine inventory at WH-B below 15% threshold. Reorder immediately.', timestamp: new Date(Date.now() - 900000).toISOString(), read: false },
  { id: '4', type: 'eco_suggestion', severity: 'low', title: 'Eco Route Available', message: 'Switching to electric vehicle for Zone-G routes saves 2.1 kg CO₂ today.', timestamp: new Date(Date.now() - 600000).toISOString(), read: true }
];

router.get('/', (req, res) => {
  const { unread, type } = req.query;
  let filtered = [...alerts];
  if (unread === 'true') filtered = filtered.filter(a => !a.read);
  if (type) filtered = filtered.filter(a => a.type === type);
  res.json({
    alerts: filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)),
    unread_count: alerts.filter(a => !a.read).length,
    total: alerts.length
  });
});

router.patch('/:id/read', (req, res) => {
  const alert = alerts.find(a => a.id === req.params.id);
  if (!alert) return res.status(404).json({ error: 'Alert not found' });
  alert.read = true;
  res.json({ success: true, alert });
});

router.post('/read-all', (req, res) => {
  alerts.forEach(a => a.read = true);
  res.json({ success: true });
});

router.delete('/:id', (req, res) => {
  alerts = alerts.filter(a => a.id !== req.params.id);
  res.json({ success: true });
});

export function addAlert(alertData) {
  const newAlert = { id: Date.now().toString(), read: false, ...alertData };
  alerts.unshift(newAlert);
  if (global.broadcast) global.broadcast({ type: 'NEW_ALERT', alert: newAlert });
  return newAlert;
}

export default router;