export async function dispatchAgent({ area, disaster, requirements, inventory, route }, db) {
  if (!route.selectedRoute) return { agent: 'Dispatch Agent', created: false, reason: 'No safe route available' };
  const vehicle = await db.get("SELECT * FROM vehicles WHERE status='Available' AND capacity >= 250 ORDER BY capacity ASC LIMIT 1");
  if (!vehicle) return { agent: 'Dispatch Agent', created: false, reason: 'No suitable available vehicle' };
  const missing = inventory.checks.filter(x => !x.sufficient).map(x => x.item);
  const status = missing.length ? 'Needs Review' : 'Dispatched';
  const result = await db.run(
    'INSERT INTO orders (area,disaster,supplies,vehicle,route,priority,status) VALUES (?,?,?,?,?,?,?)',
    [area, disaster, JSON.stringify(requirements), vehicle.name, route.selectedRoute, 'High', status]
  );
  if (!missing.length) {
    for (const [item, needed] of Object.entries(requirements)) {
      await db.run('UPDATE supplies SET quantity = MAX(quantity - ?, 0) WHERE item = ?', [needed, item]);
    }
  }
  await db.run("UPDATE vehicles SET status='Assigned' WHERE id=?", [vehicle.id]);
  return { agent: 'Dispatch Agent', created: true, orderId: result.lastID, vehicle: vehicle.name, status, missingItems: missing };
}
