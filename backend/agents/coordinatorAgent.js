import { getDb } from '../database/db.js';
import { weatherAgent } from './weatherAgent.js';
import { demandAgent } from './demandAgent.js';
import { inventoryAgent } from './inventoryAgent.js';
import { routeSafetyAgent } from './routeSafetyAgent.js';
import { dispatchAgent } from './dispatchAgent.js';

export async function runResponseWorkflow(type) {
  const db = getDb();
  const area = type === 'Flood' ? 'Musheerabad' : type === 'Cyclone' ? 'LB Nagar' : 'Charminar';
  const log = async (agent, message, status='Completed') =>
    db.run('INSERT INTO agent_logs (agent,status,message) VALUES (?,?,?)', [agent,status,message]);

  await db.run('INSERT INTO disasters (type,area,severity,status) VALUES (?,?,?,?)', [type,area,'High','Active']);
  const weather = await weatherAgent(type);
  await log(weather.agent, weather.risk);
  const demand = await demandAgent(type);
  await log(demand.agent, `Estimated ${demand.affectedPeople} affected people.`);
  const inventory = await inventoryAgent(demand.requirements, db);
  await log(inventory.agent, inventory.sufficient ? 'All requested stock is available.' : 'Some requested items are insufficient.');
  const route = await routeSafetyAgent(area);
  await log(route.agent, `Selected route: ${route.selectedRoute ?? 'No safe route'}.`);
  const dispatch = await dispatchAgent({area, disaster:type, requirements:demand.requirements, inventory, route}, db);
  await log(dispatch.agent, dispatch.created ? `Created order #${dispatch.orderId} using ${dispatch.vehicle}.` : dispatch.reason, dispatch.created ? 'Completed' : 'Needs Review');
  await log('Coordinator Agent', 'Multi-agent response workflow finished.');
  return { area, weather, demand, inventory, route, dispatch };
}
