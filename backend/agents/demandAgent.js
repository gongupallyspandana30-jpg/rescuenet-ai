export async function demandAgent(disasterType) {
  const people = disasterType === 'Earthquake' ? 700 : disasterType === 'Cyclone' ? 900 : 600;
  return { agent: 'Demand Agent', affectedPeople: people, requirements: { 'Drinking Water': people * 3, 'Food Kits': Math.ceil(people * 0.8), 'First Aid Kits': Math.ceil(people * 0.2), 'Blankets': Math.ceil(people * 0.5) } };
}
