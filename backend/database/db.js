import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

let db;
export async function initDb() {
  db = await open({ filename: './database/rescuenet.db', driver: sqlite3.Database });
  await db.exec(`
    CREATE TABLE IF NOT EXISTS disasters (id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT, area TEXT, severity TEXT, status TEXT);
    CREATE TABLE IF NOT EXISTS vehicles (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, capacity INTEGER, location TEXT, status TEXT);
    CREATE TABLE IF NOT EXISTS supplies (id INTEGER PRIMARY KEY AUTOINCREMENT, item TEXT, quantity INTEGER, unit TEXT, warehouse TEXT);
    CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, area TEXT, disaster TEXT, supplies TEXT, vehicle TEXT, route TEXT, priority TEXT, status TEXT);
    CREATE TABLE IF NOT EXISTS agent_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, agent TEXT, status TEXT, message TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
  `);
  const count = await db.get('SELECT COUNT(*) AS count FROM vehicles');
  if (count.count === 0) {
    await db.run("INSERT INTO vehicles (name,capacity,location,status) VALUES ('Relief Van 01',500,'Secunderabad','Available'),('Relief Truck 02',1200,'Gachibowli','Available'),('Medical Van 03',250,'Miyapur','Available')");
    await db.run("INSERT INTO supplies (item,quantity,unit,warehouse) VALUES ('Drinking Water',1800,'litres','Central Warehouse'),('Food Kits',900,'kits','Central Warehouse'),('First Aid Kits',250,'kits','Medical Warehouse'),('Blankets',600,'pieces','Central Warehouse')");
    await db.run("INSERT INTO disasters (type,area,severity,status) VALUES ('Flood','Musheerabad','High','Active')");
  }
  await db.run("UPDATE vehicles SET status='Available'");
  await db.run("UPDATE supplies SET quantity = CASE item WHEN 'Drinking Water' THEN 1800 WHEN 'Food Kits' THEN 900 WHEN 'First Aid Kits' THEN 250 WHEN 'Blankets' THEN 600 ELSE quantity END");
}
export function getDb() { if (!db) throw new Error('Database not initialized'); return db; }
