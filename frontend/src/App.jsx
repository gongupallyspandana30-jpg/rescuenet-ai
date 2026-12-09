
import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Activity, AlertTriangle, Boxes, Truck, MapPin,
  BrainCircuit, RefreshCw, ShieldCheck, ClipboardList,
  BarChart3, LayoutDashboard, PackageCheck, Route, CheckCircle2,
  Radio, Zap, CloudRain, Clock3
} from 'lucide-react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const API = 'http://localhost:5000/api';

const sections = [
  'Dashboard', 'Disasters', 'Live Map', 'Inventory',
  'Vehicles', 'AI Agents', 'Relief Orders', 'Reports'
];

export default function App() {
  const [page, setPage] = useState('Dashboard');
  const [data, setData] = useState(null);
  const [logs, setLogs] = useState([]);
  const [type, setType] = useState('Flood');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function refresh() {
    try {
      const [d, l] = await Promise.all([
        axios.get(`${API}/dashboard`),
        axios.get(`${API}/agents/logs`)
      ]);
      setData(d.data);
      setLogs(l.data);
      setError('');
    } catch {
      setError('Backend connection failed. Check port 5000.');
    }
  }

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 5000);
    return () => clearInterval(timer);
  }, []);

  async function simulate() {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const response = await axios.post(`${API}/simulate`, { type });
      const result = response.data;
      setMessage(
        result.dispatch.created
          ? `Success! Relief order #${result.dispatch.orderId} created.`
          : `Workflow completed: ${result.dispatch.reason}`
      );
      await refresh();
      setPage('AI Agents');
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setBusy(false);
    }
  }

  async function updateOrderStatus(orderId, status) {
    try {
      await axios.patch(`${API}/orders/${orderId}/status`, { status });
      await refresh();
      setMessage(`Order #${orderId} updated to ${status}.`);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  }

  const stats = data?.stats || {};

  const iconMap = {
    Dashboard: LayoutDashboard,
    Disasters: AlertTriangle,
    'Live Map': MapPin,
    Inventory: Boxes,
    Vehicles: Truck,
    'AI Agents': BrainCircuit,
    'Relief Orders': ClipboardList,
    Reports: BarChart3
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <ShieldCheck size={28} />
          <span>RescueNet <b>AI</b></span>
        </div>
        <p className="navlabel">COMMAND CENTER</p>

        {sections.map(section => {
          const Icon = iconMap[section];
          return (
            <button
              key={section}
              className={`navitem ${page === section ? 'active' : ''}`}
              onClick={() => setPage(section)}
            >
              <Icon size={18} /> {section}
            </button>
          );
        })}

        <div className="sidefoot">
          DEMO ENVIRONMENT<br />
          <span>Simulated operational data</span>
        </div>
      </aside>

      <main className="main">
        <header>
          <div>
            <p className="eyebrow">EMERGENCY RESPONSE PLATFORM</p>
            <h1>{page}</h1>
            <p className="muted">
              Coordinate emergency response and essential supplies.
            </p>
          </div>
          <div className="live"><i /> SYSTEM ONLINE</div>
        </header>

        {error && <div className="notice error">{error}</div>}
        {message && <div className="notice">{message}</div>}

        {page === 'Dashboard' && (
          <>
            <section className="commandHero">
              <div className="heroContent">
                <span className="heroTag"><Radio size={13} /> LIVE COMMAND CENTER</span>
                <h2>Hyderabad Emergency Operations</h2>
                <p>AI agents are monitoring demand, inventory, routes, and response capacity.</p>
                <button className="heroButton" onClick={() => setPage('Live Map')}>
                  <MapPin size={17} /> Open live response map
                </button>
              </div>
              <div className="heroVisual" aria-hidden="true">
                <div className="pulseRing ringOne" />
                <div className="pulseRing ringTwo" />
                <div className="pulseCore"><ShieldCheck size={32} /></div>
              </div>
            </section>

            <section className="stats">
              <Stat icon={AlertTriangle} label="Active disasters" value={stats.activeDisasters ?? 0} tone="red" />
              <Stat icon={Truck} label="Available vehicles" value={stats.availableVehicles ?? 0} tone="teal" />
              <Stat icon={Boxes} label="Supply categories" value={stats.supplyItems ?? 0} tone="blue" />
              <Stat icon={Activity} label="Pending orders" value={stats.pendingOrders ?? 0} tone="amber" />
            </section>

            <div className="dashboardGrid">
              <section className="panel scenarioPanel">
                <div className="sectionHeading">
                  <div>
                    <span className="kicker">AI RESPONSE LAB</span>
                    <h2>Run a response scenario</h2>
                  </div>
                  <div className="agentCount"><Zap size={14} /> 6 agents</div>
                </div>

                <div className="scenarioCards">
                  {[
                    { name: 'Flood', icon: CloudRain, detail: 'Heavy rainfall' },
                    { name: 'Cyclone', icon: Activity, detail: 'Storm impact' },
                    { name: 'Earthquake', icon: AlertTriangle, detail: 'Urban damage' }
                  ].map(({ name, icon: Icon, detail }) => (
                    <button
                      type="button"
                      key={name}
                      className={`scenarioCard ${type === name ? 'selected' : ''}`}
                      onClick={() => setType(name)}
                    >
                      <Icon size={20} />
                      <b>{name}</b>
                      <small>{detail}</small>
                      {type === name && <CheckCircle2 className="selectedCheck" size={16} />}
                    </button>
                  ))}
                </div>

                <button className="runButton" onClick={simulate} disabled={busy}>
                  {busy ? <RefreshCw className="spin" size={17} /> : <Activity size={17} />}
                  {busy ? 'Coordinating agents...' : `Run ${type} response`}
                </button>
              </section>

              <section className="panel readinessPanel">
                <div className="sectionHeading">
                  <div>
                    <span className="kicker">SUPPLY STATUS</span>
                    <h2>Readiness</h2>
                  </div>
                  <span className="liveDot"><i /> Live</span>
                </div>
                <div className="readinessList">
                  {(data?.supplies || []).slice(0, 4).map((s, index) => {
                    const levels = [100, 72, 58, 82];
                    const level = levels[index % levels.length];
                    return (
                      <div className="readinessItem" key={s.id}>
                        <div><b>{s.item}</b><span>{s.quantity} {s.unit}</span></div>
                        <div className="progressTrack"><i style={{ width: `${level}%` }} /></div>
                      </div>
                    );
                  })}
                  {!data?.supplies?.length && <p className="muted">Loading supply status...</p>}
                </div>
              </section>

              <section className="panel activityPanel">
                <div className="sectionHeading">
                  <div>
                    <span className="kicker">EVENT STREAM</span>
                    <h2>Live activity</h2>
                  </div>
                  <Clock3 size={18} />
                </div>
                <div className="activityStream">
                  {(logs || []).slice(0, 5).map((log, index) => (
                    <div className="activityItem" key={log.id}>
                      <span className={`activityMarker marker${index % 3}`} />
                      <div>
                        <b>{log.agent}</b>
                        <p>{log.message}</p>
                        <small>{log.status}</small>
                      </div>
                    </div>
                  ))}
                  {!logs.length && (
                    <div className="emptyActivity">
                      <Radio size={22} />
                      <p>Run a simulation to start the agent event stream.</p>
                    </div>
                  )}
                </div>
              </section>

              <section className="panel incidentsPanel">
                <div className="sectionHeading">
                  <div>
                    <span className="kicker">AREA WATCH</span>
                    <h2>Priority incidents</h2>
                  </div>
                  <button className="textButton" onClick={() => setPage('Disasters')}>View all</button>
                </div>
                {(data?.disasters || []).slice(0, 3).map((d, index) => (
                  <button
                    type="button"
                    className="incidentRow"
                    key={d.id}
                    onClick={() => setPage('Live Map')}
                  >
                    <span className={`severityBar severity${index % 3}`} />
                    <div>
                      <b>{d.area}</b>
                      <small>{d.type} · {d.status}</small>
                    </div>
                    <span className="severityBadge">{d.severity}</span>
                    <MapPin size={16} />
                  </button>
                ))}
                {!data?.disasters?.length && <p className="muted">No incidents recorded.</p>}
              </section>
            </div>
          </>
        )}

        {page === 'Disasters' && (
          <section className="panel">
            <div className="sectionHeading">
              <div>
                <span className="kicker">ACTIVE MONITORING</span>
                <h2>Disaster incidents</h2>
              </div>
              <span className="liveDot"><i /> Live feed</span>
            </div>
            <div className="disasterGrid">
              {(data?.disasters || []).map(d => (
                <article className="disasterCard" key={d.id}>
                  <div className="disasterCardTop">
                    <div className="disasterIcon">
                      {d.type === 'Flood' ? <CloudRain size={22} /> : d.type === 'Cyclone' ? <Activity size={22} /> : <AlertTriangle size={22} />}
                    </div>
                    <span className={`severityBadge ${d.severity === 'High' ? 'high' : ''}`}>{d.severity} severity</span>
                  </div>
                  <h3>{d.type}</h3>
                  <p><MapPin size={14} /> {d.area}</p>
                  <div className="disasterMeta">
                    <span><i /> {d.status}</span>
                    <small>Incident #{d.id}</small>
                  </div>
                </article>
              ))}
              {!data?.disasters?.length && <p className="muted">No incidents recorded.</p>}
            </div>
          </section>
        )}

        {page === 'Live Map' && (
          <section className="panel mapPanel">
            <h2>Hyderabad Response Map</h2>
            <p className="muted">Simulated disaster areas, warehouses, and available vehicles.</p>
            <MapContainer center={[17.385, 78.4867]} zoom={11} scrollWheelZoom>
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {(data?.disasters || []).map(d => (
                <CircleMarker
                  key={`disaster-${d.id}`}
                  center={d.area === 'Musheerabad' ? [17.415, 78.498] : d.area === 'LB Nagar' ? [17.349, 78.548] : [17.361, 78.474]}
                  radius={12}
                  pathOptions={{ color: '#c24132', fillColor: '#ef6a5b', fillOpacity: 0.75 }}
                >
                  <Popup><b>{d.type}</b><br />{d.area} - {d.severity}</Popup>
                </CircleMarker>
              ))}
              {(data?.vehicles || []).map((v, index) => (
                <CircleMarker
                  key={`vehicle-${v.id}`}
                  center={[
                    [17.439,78.498],
                    [17.435,78.390],
                    [17.398,78.448],
                    [17.370,78.520]
                  ][index] || [17.385,78.486]}
                  radius={7}
                  pathOptions={{ color: '#147e70', fillColor: '#54c5ae', fillOpacity: 0.9 }}
                >
                  <Popup><b>{v.name}</b><br />{v.location}<br />{v.status}</Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </section>
        )}

        {page === 'Inventory' && (
          <section className="panel">
            <h2>Supply Inventory</h2>
            <div className="inventoryGrid">
              {(data?.supplies || []).map(s => (
                <div className="inventoryCard" key={s.id}>
                  <div className="inventoryIcon"><PackageCheck size={20} /></div>
                  <div>
                    <b>{s.item}</b>
                    <strong>{s.quantity}</strong>
                    <small>{s.unit} · {s.warehouse}</small>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {page === 'Vehicles' && (
          <section className="panel">
            <h2>Vehicle Fleet</h2>
            <div className="vehicleGrid">
              {(data?.vehicles || []).map(v => (
                <div className="vehicleCard" key={v.id}>
                  <div className="vehicleIcon"><Truck size={22} /></div>
                  <div>
                    <b>{v.name}</b>
                    <p>{v.location}</p>
                    <small>Capacity: {v.capacity} units</small>
                  </div>
                  <span className={`status ${v.status === 'Available' ? 'available' : 'assigned'}`}>{v.status}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {page === 'AI Agents' && (
          <section className="panel agentPanel">
            <h2>Six Collaborative Agents</h2>
            {['Coordinator Agent','Weather Agent','Demand Agent','Inventory Agent','Route Safety Agent','Dispatch Agent'].map(agent => {
              const entries = logs.filter(l => l.agent === agent);
              return (
                <div className="log" key={agent}>
                  <span className={entries.length ? 'dot' : 'dot idle'} />
                  <div>
                    <b>{agent}</b>
                    <p>{entries[0]?.message || 'Waiting for workflow execution'}</p>
                    <small>{entries.length ? entries[0].status : 'Not yet executed'}</small>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {page === 'Relief Orders' && (
          <section className="panel">
            <h2>Relief Delivery Orders</h2>
            <TableOrders orders={data?.orders || []} onStatusChange={updateOrderStatus} />
          </section>
        )}

        {page === 'Reports' && (
          <div className="reportsGrid">
            <section className="panel">
              <h2>Inventory Levels</h2>
              <div className="chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.supplies || []}>
                    <XAxis dataKey="item" hide />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="quantity" fill="#54c5ae" radius={[6,6,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
            <section className="panel">
              <h2>Vehicle Availability</h2>
              <div className="chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Available', value: stats.availableVehicles ?? 0 },
                        { name: 'Assigned', value: (data?.vehicles?.length || 0) - (stats.availableVehicles ?? 0) }
                      ]}
                      dataKey="value"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                    >
                      <Cell fill="#54c5ae" /><Cell fill="#e9a23b" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </section>
            <section className="panel reportSummary">
              <h2>Response Summary</h2>
              <p><AlertTriangle size={16} /> Disasters <strong>{data?.disasters?.length || 0}</strong></p>
              <p><Truck size={16} /> Vehicles <strong>{data?.vehicles?.length || 0}</strong></p>
              <p><ClipboardList size={16} /> Relief orders <strong>{data?.orders?.length || 0}</strong></p>
              <p><BrainCircuit size={16} /> Agent actions <strong>{logs.length}</strong></p>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

function Stat({ icon: Icon, label, value, tone = 'teal' }) {
  return (
    <div className={`stat stat-${tone}`}>
      <div className="staticon"><Icon size={20} /></div>
      <p>{label}</p>
      <strong>{value}</strong>
    </div>
  );
}

function TableOrders({ orders, onStatusChange }) {
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            <th>Order</th><th>Disaster</th><th>Area</th>
            <th>Vehicle</th><th>Priority</th><th>Status</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(o => (
            <tr key={o.id}>
              <td>#{o.id}</td><td>{o.disaster}</td>
              <td>{o.area}</td><td>{o.vehicle}</td>
              <td>{o.priority}</td><td>{o.status}</td>
              <td>
                <select
                  className="statusSelect"
                  value={o.status}
                  onChange={e => onStatusChange(o.id, e.target.value)}
                  aria-label={`Update status for order ${o.id}`}
                >
                  <option>Pending</option>
                  <option>Dispatched</option>
                  <option>In Transit</option>
                  <option>Delivered</option>
                  <option>Needs Review</option>
                </select>
              </td>
            </tr>
          ))}
          {!orders.length && (
            <tr><td colSpan="7">No orders yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
