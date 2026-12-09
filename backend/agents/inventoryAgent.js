export async function inventoryAgent(requirements, db) {
  const stock = await db.all('SELECT * FROM supplies');
  const checks = Object.entries(requirements).map(([item, needed]) => {
    const row = stock.find(s => s.item === item);
    return { item, needed, available: row?.quantity ?? 0, sufficient: (row?.quantity ?? 0) >= needed };
  });
  return { agent: 'Inventory Agent', checks, sufficient: checks.every(x => x.sufficient) };
}
