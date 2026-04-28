import express from 'express';

const router = express.Router();

const CITY_GRAPH = {
  'Warehouse-A': { 'Hub-North': { dist: 15, time: 20, traffic: 1.0 }, 'Hub-West': { dist: 22, time: 30, traffic: 1.2 } },
  'Warehouse-B': { 'Hub-South': { dist: 18, time: 25, traffic: 1.1 }, 'Hub-East': { dist: 12, time: 15, traffic: 0.9 } },
  'Hub-North':   { 'Warehouse-A': { dist: 15, time: 20, traffic: 1.0 }, 'Zone-A': { dist: 8, time: 12, traffic: 1.0 }, 'Zone-B': { dist: 10, time: 14, traffic: 1.1 }, 'Hub-East': { dist: 20, time: 28, traffic: 1.3 } },
  'Hub-South':   { 'Warehouse-B': { dist: 18, time: 25, traffic: 1.1 }, 'Zone-C': { dist: 9, time: 13, traffic: 1.0 }, 'Zone-D': { dist: 11, time: 16, traffic: 1.2 } },
  'Hub-East':    { 'Warehouse-B': { dist: 12, time: 15, traffic: 0.9 }, 'Hub-North': { dist: 20, time: 28, traffic: 1.3 }, 'Zone-E': { dist: 7, time: 10, traffic: 1.0 }, 'Zone-F': { dist: 13, time: 18, traffic: 1.1 } },
  'Hub-West':    { 'Warehouse-A': { dist: 22, time: 30, traffic: 1.2 }, 'Zone-G': { dist: 6, time: 9, traffic: 0.8 }, 'Zone-H': { dist: 14, time: 19, traffic: 1.0 } },
  'Zone-A':      { 'Hub-North': { dist: 8, time: 12, traffic: 1.0 }, 'Delivery-1': { dist: 3, time: 5, traffic: 1.0 }, 'Delivery-2': { dist: 4, time: 6, traffic: 1.0 } },
  'Zone-B':      { 'Hub-North': { dist: 10, time: 14, traffic: 1.1 }, 'Delivery-3': { dist: 3, time: 5, traffic: 1.0 }, 'Delivery-4': { dist: 5, time: 7, traffic: 1.0 } },
  'Zone-C':      { 'Hub-South': { dist: 9, time: 13, traffic: 1.0 }, 'Delivery-5': { dist: 4, time: 6, traffic: 1.0 } },
  'Zone-D':      { 'Hub-South': { dist: 11, time: 16, traffic: 1.2 }, 'Delivery-6': { dist: 3, time: 5, traffic: 1.0 } },
  'Zone-E':      { 'Hub-East': { dist: 7, time: 10, traffic: 1.0 }, 'Delivery-7': { dist: 4, time: 6, traffic: 1.0 } },
  'Zone-F':      { 'Hub-East': { dist: 13, time: 18, traffic: 1.1 }, 'Delivery-8': { dist: 3, time: 5, traffic: 1.0 } },
  'Zone-G':      { 'Hub-West': { dist: 6, time: 9, traffic: 0.8 }, 'Delivery-9': { dist: 2, time: 3, traffic: 1.0 } },
  'Zone-H':      { 'Hub-West': { dist: 14, time: 19, traffic: 1.0 }, 'Delivery-10': { dist: 5, time: 7, traffic: 1.0 } },
  'Delivery-1':  { 'Zone-A': { dist: 3, time: 5, traffic: 1.0 } },
  'Delivery-2':  { 'Zone-A': { dist: 4, time: 6, traffic: 1.0 } },
  'Delivery-3':  { 'Zone-B': { dist: 3, time: 5, traffic: 1.0 } },
  'Delivery-4':  { 'Zone-B': { dist: 5, time: 7, traffic: 1.0 } },
  'Delivery-5':  { 'Zone-C': { dist: 4, time: 6, traffic: 1.0 } },
  'Delivery-6':  { 'Zone-D': { dist: 3, time: 5, traffic: 1.0 } },
  'Delivery-7':  { 'Zone-E': { dist: 4, time: 6, traffic: 1.0 } },
  'Delivery-8':  { 'Zone-F': { dist: 3, time: 5, traffic: 1.0 } },
  'Delivery-9':  { 'Zone-G': { dist: 2, time: 3, traffic: 1.0 } },
  'Delivery-10': { 'Zone-H': { dist: 5, time: 7, traffic: 1.0 } },
};

let blockedEdges = new Set();

function dijkstra(graph, start, end, blockedSet = new Set()) {
  const dist = {};
  const prev = {};
  const visited = new Set();
  const queue = [{ node: start, cost: 0 }];
  Object.keys(graph).forEach(n => { dist[n] = Infinity; prev[n] = null; });
  dist[start] = 0;

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const { node: curr } = queue.shift();
    if (curr === end) break;
    if (visited.has(curr)) continue;
    visited.add(curr);
    const neighbors = graph[curr] || {};
    for (const [neighbor, edge] of Object.entries(neighbors)) {
      const edgeKey = `${curr}-${neighbor}`;
      if (blockedSet.has(edgeKey) || blockedSet.has(`${neighbor}-${curr}`)) continue;
      const newCost = dist[curr] + edge.dist * edge.traffic;
      if (newCost < dist[neighbor]) {
        dist[neighbor] = newCost;
        prev[neighbor] = curr;
        queue.push({ node: neighbor, cost: newCost });
      }
    }
  }

  const path = [];
  let curr = end;
  while (curr !== null) { path.unshift(curr); curr = prev[curr]; }
  return path[0] === start ? { path, dist: dist[end] } : { path: [], dist: Infinity };
}

function calcCarbon(distKm, vehicleType = 'truck') {
  const factors = { truck: 0.27, van: 0.15, electric: 0.05 };
  return parseFloat(((factors[vehicleType] || 0.27) * distKm).toFixed(2));
}

function calcETA(distKm, trafficMultiplier = 1.0, avgSpeedKmh = 50) {
  const effectiveSpeed = avgSpeedKmh / trafficMultiplier;
  const hours = distKm / effectiveSpeed;
  const minutes = Math.round(hours * 60);
  const etaDate = new Date(Date.now() + minutes * 60000);
  return {
    minutes,
    etaTime: etaDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    etaISO: etaDate.toISOString()
  };
}

router.post('/optimize', (req, res) => {
  const { destinations = [], warehouse = 'Warehouse-A', vehicleType = 'truck' } = req.body;
  const defaultDestinations = ['Delivery-1', 'Delivery-3', 'Delivery-5', 'Delivery-7', 'Delivery-9'];
  const targets = destinations.length > 0 ? destinations : defaultDestinations;

  const routes = targets.map(dest => {
    const { path, dist } = dijkstra(CITY_GRAPH, warehouse, dest, blockedEdges);
    const distKm = parseFloat(dist.toFixed(1));
    const carbon = calcCarbon(distKm, vehicleType);
    const eta = calcETA(distKm);
    return {
      destination: dest, path, distance_km: distKm, carbon_kg: carbon, eta,
      status: path.length > 0 ? 'optimized' : 'no_route',
      is_eco_friendly: vehicleType === 'electric' || distKm < 20
    };
  });

  const totalCarbon = routes.reduce((s, r) => s + r.carbon_kg, 0);
  res.json({
    success: true, warehouse, routes,
    summary: {
      total_routes: routes.length,
      optimized: routes.filter(r => r.status === 'optimized').length,
      total_distance_km: parseFloat(routes.reduce((s, r) => s + r.distance_km, 0).toFixed(1)),
      total_carbon_kg: parseFloat(totalCarbon.toFixed(2)),
      eco_saving_kg: parseFloat((totalCarbon * 0.3).toFixed(2)),
      avg_eta_minutes: Math.round(routes.reduce((s, r) => s + r.eta.minutes, 0) / routes.length)
    }
  });
});

router.post('/block', (req, res) => {
  const { from, to } = req.body;
  const edgeKey = `${from}-${to}`;
  blockedEdges.add(edgeKey);
  if (global.broadcast) global.broadcast({ type: 'ROUTE_BLOCKED', edge: edgeKey, from, to });
  res.json({ success: true, blocked: edgeKey, totalBlocked: blockedEdges.size });
});

router.post('/unblock', (req, res) => {
  blockedEdges.clear();
  if (global.broadcast) global.broadcast({ type: 'ROUTES_CLEARED' });
  res.json({ success: true, message: 'All routes cleared' });
});

router.get('/graph', (req, res) => {
  res.json({ graph: CITY_GRAPH, blockedEdges: Array.from(blockedEdges), nodes: Object.keys(CITY_GRAPH) });
});

export default router;