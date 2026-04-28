import express from 'express';
import { addAlert } from './alerts.js';

const router = express.Router();

let activeSimulations = [];
let simulationHistory = [];

router.post('/disruption', (req, res) => {
  const { type = 'traffic_jam', location = 'Hub-North', severity = 'medium', affectedRoutes = [] } = req.body;
  const simulation = {
    id: Date.now().toString(), type, location, severity, affectedRoutes,
    timestamp: new Date().toISOString(), status: 'active',
    impact: calculateImpact(type, severity),
    alternatives: generateAlternatives(location, type)
  };
  activeSimulations.push(simulation);
  simulationHistory.push(simulation);
  if (global.broadcast) {
    global.broadcast({ type: 'DISRUPTION_ALERT', simulation, message: `${type.replace('_', ' ').toUpperCase()} detected at ${location}!` });
  }
  generateAlerts(simulation);
  res.json({ success: true, simulation, message: `Disruption simulated at ${location}`, recommendations: simulation.alternatives });
});

router.post('/demand-spike', (req, res) => {
  const { region = 'North', multiplier = 1.5, product = 'Electronics' } = req.body;
  const spike = {
    id: Date.now().toString(), type: 'demand_spike', region, product, multiplier,
    timestamp: new Date().toISOString(),
    recommendations: [
      { action: 'Activate backup warehouse WH-C', priority: 'high' },
      { action: `Increase ${product} stock by ${Math.round((multiplier - 1) * 100)}%`, priority: 'high' },
      { action: 'Deploy additional delivery vehicles', priority: 'medium' },
      { action: 'Split deliveries into smaller batches', priority: 'medium' },
      { action: 'Notify customers of potential delays', priority: 'low' }
    ]
  };
  if (global.broadcast) {
    global.broadcast({ type: 'DEMAND_SPIKE', spike, message: `Demand spike ${Math.round((multiplier - 1) * 100)}% in ${region} for ${product}` });
  }
  res.json({ success: true, spike });
});

router.get('/active', (req, res) => {
  res.json({ simulations: activeSimulations, count: activeSimulations.length });
});

router.delete('/clear', (req, res) => {
  activeSimulations = [];
  if (global.broadcast) global.broadcast({ type: 'SIMULATIONS_CLEARED' });
  res.json({ success: true, message: 'All simulations cleared' });
});

function calculateImpact(type, severity) {
  const delays = { low: 10, medium: 25, high: 60 };
  const costMap = { traffic_jam: 1.2, road_block: 2.5, weather: 1.8, accident: 3.0 };
  return {
    delay_minutes: delays[severity] || 25,
    cost_increase_pct: Math.round(((costMap[type] || 1.5) - 1) * 100),
    affected_deliveries: Math.floor(Math.random() * 8) + 2,
    carbon_increase_pct: Math.round((delays[severity] || 25) * 0.4)
  };
}

function generateAlternatives(location, type) {
  const alternativeRoutes = {
    'Hub-North': ['Hub-East → Zone-A', 'Hub-West → Zone-B bypass'],
    'Hub-South': ['Hub-East → Zone-C detour', 'Warehouse-A alt path'],
    'Hub-East': ['Hub-North eastern bypass', 'Hub-South coastal route'],
    'default': ['Use Highway 101 bypass', 'Activate Warehouse-B fallback']
  };
  const routes = alternativeRoutes[location] || alternativeRoutes['default'];
  return [
    { type: 'alternative_route', description: routes[0], eta_impact: '+12 min', cost_impact: '+5%' },
    { type: 'warehouse_switch', description: 'Switch to Warehouse-B', eta_impact: '+8 min', cost_impact: '+3%' },
    { type: 'split_delivery', description: 'Split into 2 smaller batches', eta_impact: '+20 min', cost_impact: '+8%' },
    { type: 'delay', description: 'Wait for clearance (estimated 30 min)', eta_impact: '+30 min', cost_impact: '0%' }
  ];
}

function generateAlerts(simulation) {
  try {
    addAlert({
      type: 'disruption', severity: simulation.severity,
      title: `${simulation.type.replace('_', ' ')} at ${simulation.location}`,
      message: `Disruption detected. ${simulation.impact.affected_deliveries} deliveries affected. Delay: ${simulation.impact.delay_minutes} min.`,
      timestamp: new Date().toISOString()
    });
  } catch (e) {}
}

export default router;