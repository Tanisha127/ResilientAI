import express from 'express';

const router = express.Router();

const DELIVERIES = [
  { id: 'D001', destination: 'Delivery-1', zone: 'Zone-A', distance_km: 26, base_eta_min: 38, status: 'in-transit', driver: 'Alex M.', load: '42 units Electronics' },
  { id: 'D002', destination: 'Delivery-3', zone: 'Zone-B', distance_km: 33, base_eta_min: 47, status: 'in-transit', driver: 'Sam K.', load: '28 units Clothing' },
  { id: 'D003', destination: 'Delivery-5', zone: 'Zone-C', distance_km: 30, base_eta_min: 43, status: 'pending', driver: 'Raj P.', load: '35 units Food' },
  { id: 'D004', destination: 'Delivery-7', zone: 'Zone-E', distance_km: 22, base_eta_min: 31, status: 'in-transit', driver: 'Chen L.', load: '19 units Medicine' },
  { id: 'D005', destination: 'Delivery-9', zone: 'Zone-G', distance_km: 28, base_eta_min: 32, status: 'delivered', driver: 'Priya N.', load: '55 units Electronics' },
];

let trafficMultiplier = 1.0;
let disruptionMultiplier = 1.0;

router.get('/all', (req, res) => {
  const now = new Date();
  const deliveries = DELIVERIES.map(d => {
    const effectiveMultiplier = d.status === 'in-transit' ? trafficMultiplier * disruptionMultiplier : 1.0;
    const adjustedMinutes = Math.round(d.base_eta_min * effectiveMultiplier);
    const etaTime = new Date(now.getTime() + adjustedMinutes * 60000);
    const delayed = effectiveMultiplier > 1.15;
    return {
      ...d,
      eta_minutes: adjustedMinutes,
      eta_time: etaTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      eta_iso: etaTime.toISOString(),
      traffic_factor: parseFloat(effectiveMultiplier.toFixed(2)),
      is_delayed: delayed,
      delay_minutes: delayed ? Math.round(adjustedMinutes - d.base_eta_min) : 0,
      carbon_kg: parseFloat((d.distance_km * 0.27 * effectiveMultiplier).toFixed(2))
    };
  });

  res.json({
    success: true, deliveries, traffic_multiplier: trafficMultiplier, disruption_multiplier: disruptionMultiplier,
    summary: {
      total: deliveries.length,
      in_transit: deliveries.filter(d => d.status === 'in-transit').length,
      delayed: deliveries.filter(d => d.is_delayed).length,
      delivered: deliveries.filter(d => d.status === 'delivered').length,
      avg_eta_minutes: Math.round(
        deliveries.filter(d => d.status !== 'delivered').reduce((s, d) => s + d.eta_minutes, 0) /
        Math.max(1, deliveries.filter(d => d.status !== 'delivered').length)
      )
    }
  });
});

router.post('/update-traffic', (req, res) => {
  const { multiplier = 1.0, disruption = 1.0 } = req.body;
  trafficMultiplier = parseFloat(multiplier);
  disruptionMultiplier = parseFloat(disruption);
  if (global.broadcast) {
    global.broadcast({ type: 'ETA_UPDATE', trafficMultiplier, disruptionMultiplier, message: `Traffic conditions updated. Factor: ${(trafficMultiplier * disruptionMultiplier).toFixed(2)}x` });
  }
  res.json({ success: true, trafficMultiplier, disruptionMultiplier });
});

router.get('/:id', (req, res) => {
  const delivery = DELIVERIES.find(d => d.id === req.params.id);
  if (!delivery) return res.status(404).json({ error: 'Delivery not found' });
  const now = new Date();
  const effectiveMultiplier = delivery.status === 'in-transit' ? trafficMultiplier * disruptionMultiplier : 1.0;
  const adjustedMinutes = Math.round(delivery.base_eta_min * effectiveMultiplier);
  const etaTime = new Date(now.getTime() + adjustedMinutes * 60000);
  res.json({
    ...delivery, eta_minutes: adjustedMinutes,
    eta_time: etaTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    eta_iso: etaTime.toISOString(), traffic_factor: parseFloat(effectiveMultiplier.toFixed(2)),
    is_delayed: effectiveMultiplier > 1.15
  });
});

export default router;