export async function weatherAgent(disasterType) {
  return { agent: 'Weather Agent', risk: disasterType === 'Flood' ? 'High rainfall risk (simulated)' : `${disasterType} conditions (simulated)`, source: 'Demo scenario' };
}
