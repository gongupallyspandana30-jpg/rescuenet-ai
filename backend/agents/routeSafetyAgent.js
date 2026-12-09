export async function routeSafetyAgent(area) {
  const routes = [
    { name: 'Primary route via Main Road', risk: 25, blocked: false },
    { name: 'Alternate route via Inner Ring Road', risk: 12, blocked: false },
    { name: 'Low-lying road', risk: 90, blocked: true }
  ];
  const safe = routes.filter(r => !r.blocked && r.risk < 50).sort((a,b) => a.risk-b.risk)[0];
  return { agent: 'Route Safety Agent', destination: area, selectedRoute: safe?.name ?? null, routes };
}
