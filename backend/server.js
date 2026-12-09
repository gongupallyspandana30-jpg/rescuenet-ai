import express from 'express';
import cors from 'cors';
import { initDb, getDb } from './database/db.js';
import { runResponseWorkflow } from './agents/coordinatorAgent.js';

const app = express();
app.use(cors());
app.use(express.json());

await initDb();

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'RescueNet AI API' }));

app.get('/api/dashboard', async (_req, res) => {
  const db = getDb();
  const [disasters, vehicles, supplies, orders] = await Promise.all([
    db.all('SELECT * FROM disasters ORDER BY id DESC'),
    db.all('SELECT * FROM vehicles ORDER BY id'),
    db.all('SELECT * FROM supplies ORDER BY id'),
    db.all('SELECT * FROM orders ORDER BY id DESC')
  ]);
  res.json({
    stats: {
      activeDisasters: disasters.filter(d => d.status === 'Active').length,
      availableVehicles: vehicles.filter(v => v.status === 'Available').length,
      supplyItems: supplies.length,
      pendingOrders: orders.filter(o => o.status !== 'Delivered').length
    },
    disasters, vehicles, supplies, orders
  });
});

app.get('/api/agents/logs', async (_req, res) => {
  const logs = await getDb().all('SELECT * FROM agent_logs ORDER BY id DESC LIMIT 100');
  res.json(logs);
});

app.get('/api/orders', async (_req, res) => {
  res.json(await getDb().all('SELECT * FROM orders ORDER BY id DESC'));
});

app.post('/api/simulate', async (req, res) => {
  const type = ['Flood', 'Cyclone', 'Earthquake'].includes(req.body.type) ? req.body.type : 'Flood';
  try {
    const result = await runResponseWorkflow(type);
    res.json({ message: 'Response workflow completed', ...result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Workflow failed', details: error.message });
  }
});

app.patch('/api/orders/:id/status', async (req, res) => {
  const allowed = ['Pending', 'Dispatched', 'In Transit', 'Delivered', 'Needs Review'];
  const status = req.body.status;
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const db = getDb();
  const order = await db.get('SELECT * FROM orders WHERE id = ?', [req.params.id]);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  await db.run('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
  if (status === 'Delivered') {
    await db.run("UPDATE vehicles SET status='Available' WHERE name=?", [order.vehicle]);
  }
  if (status === 'Dispatched' || status === 'In Transit') {
    await db.run("UPDATE vehicles SET status='Assigned' WHERE name=?", [order.vehicle]);
  }
  res.json({ success: true });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`RescueNet API running at http://localhost:${PORT}`));
