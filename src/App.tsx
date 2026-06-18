import { FormEvent, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  Bell,
  CheckCircle2,
  ChevronRight,
  Gauge,
  HelpCircle,
  LayoutDashboard,
  Leaf,
  LogOut,
  Settings,
  ShieldCheck,
  Smartphone,
  SunMedium,
  Zap,
} from 'lucide-react';
import {
  authenticate,
  buildDashboardMetrics,
  buildHealthSummary,
  generateMaintenanceAlerts,
  sampleHealthReadings,
  sampleProductionReadings,
  type HealthReading,
  type MaintenanceAlert,
  type User,
} from './cleanEnergyData';

const navigation = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Systems', icon: BatteryCharging },
  { label: 'Alerts', icon: Bell },
  { label: 'Support', icon: HelpCircle },
  { label: 'Settings', icon: Settings },
];

function App() {
  const [user, setUser] = useState<User | null>(null);

  if (!user) {
    return <LoginScreen onLogin={setUser} />;
  }

  return <Dashboard user={user} onLogout={() => setUser(null)} />;
}

function LoginScreen({ onLogin }: { onLogin: (user: User) => void }) {
  const [email, setEmail] = useState('song.xiao@cleanenergy.demo');
  const [password, setPassword] = useState('Release1!');
  const [error, setError] = useState('');

  function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const authenticatedUser = authenticate(email, password);

    if (!authenticatedUser) {
      setError('Invalid demo credentials. Use the Release 1 demo account.');
      return;
    }

    setError('');
    onLogin(authenticatedUser);
  }

  return (
    <main className="login-shell">
      <section className="login-panel" aria-labelledby="login-title">
        <div className="brand-lockup">
          <div className="brand-mark">
            <SunMedium size={26} />
          </div>
          <span>CleanEnergy</span>
        </div>

        <div>
          <h1 id="login-title">Monitor solar performance with confidence.</h1>
          <p>
            Release 1 alpha prototype for SolarTech Innovations: secure access,
            production monitoring, system health, and maintenance alerts.
          </p>
        </div>

        <form className="login-form" onSubmit={submitLogin}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button type="submit">
            Sign in to dashboard
            <ChevronRight size={18} />
          </button>
        </form>

        <div className="release-note">
          <ShieldCheck size={18} />
          Demo account is prefilled for the Release 1 presentation.
        </div>
      </section>

      <aside className="login-preview" aria-label="Release 1 preview">
        <div className="preview-orbit">
          <SunMedium size={44} />
        </div>
        <div className="preview-card">
          <span>Today</span>
          <strong>42.8 kWh</strong>
          <small>Production above morning target</small>
        </div>
        <div className="preview-card warning">
          <span>Maintenance</span>
          <strong>3 alerts</strong>
          <small>One critical item requires inspection</small>
        </div>
      </aside>
    </main>
  );
}

function Dashboard({
  user,
  onLogout,
}: {
  user: User;
  onLogout: () => void;
}) {
  const metrics = useMemo(
    () => buildDashboardMetrics(sampleProductionReadings),
    [],
  );
  const healthSummary = useMemo(
    () => buildHealthSummary(sampleHealthReadings),
    [],
  );
  const alerts = useMemo(
    () => generateMaintenanceAlerts(sampleHealthReadings),
    [],
  );

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="dashboard-shell">
        <header className="topbar">
          <div>
            <p className="section-label">Solar production overview</p>
            <h1>CleanEnergy dashboard</h1>
          </div>

          <div className="user-actions">
            <div className="system-state">
              <span />
              {healthSummary.overallStatus}
            </div>
            <div className="user-chip">
              <strong>{user.name}</strong>
              <small>{user.role}</small>
            </div>
            <button className="icon-button" onClick={onLogout} aria-label="Log out">
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <section className="metric-grid" aria-label="Production metrics">
          <MetricCard
            icon={Zap}
            label="Today"
            value={`${metrics.todayKwh} kWh`}
            detail="Peak window: 12:20 PM"
          />
          <MetricCard
            icon={Activity}
            label="This week"
            value={`${metrics.weekKwh} kWh`}
            detail="6.4% above baseline"
          />
          <MetricCard
            icon={Gauge}
            label="Efficiency"
            value={`${metrics.efficiency}%`}
            detail="Latest system reading"
          />
          <MetricCard
            icon={Leaf}
            label="CO2 offset"
            value={`${metrics.co2OffsetKg} kg`}
            detail="Estimated weekly reduction"
          />
        </section>

        <section className="main-grid">
          <ProductionChart />
          <HealthPanel readings={sampleHealthReadings} />
          <AlertsPanel alerts={alerts} />
          <ReleasePanel />
        </section>
      </main>
    </div>
  );
}

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand-lockup">
        <div className="brand-mark">
          <SunMedium size={24} />
        </div>
        <span>CleanEnergy</span>
      </div>

      <nav aria-label="Main navigation">
        {navigation.map((item, index) => {
          const Icon = item.icon;
          return (
            <button className={index === 0 ? 'active' : ''} key={item.label}>
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-card">
        <Smartphone size={20} />
        <strong>Mobile ready</strong>
        <p>Release 1 layout adapts for field checks on tablets and phones.</p>
      </div>
    </aside>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof Zap;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <article className="metric-card">
      <div className="metric-icon">
        <Icon size={20} />
      </div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function ProductionChart() {
  const maxKwh = Math.max(
    ...sampleProductionReadings.map((reading) => reading.kwh),
  );

  return (
    <section className="panel chart-panel" aria-labelledby="production-title">
      <div className="panel-heading">
        <div>
          <p className="section-label">Energy production</p>
          <h2 id="production-title">Weekly output trend</h2>
        </div>
        <span className="panel-status">Live sample data</span>
      </div>

      <div className="bar-chart" role="img" aria-label="Weekly solar production">
        {sampleProductionReadings.map((reading) => (
          <div className="bar-column" key={reading.day}>
            <div
              className="bar"
              style={{ height: `${(reading.kwh / maxKwh) * 100}%` }}
            >
              <span>{reading.kwh}</span>
            </div>
            <small>{reading.day}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

function HealthPanel({ readings }: { readings: HealthReading[] }) {
  return (
    <section className="panel health-panel" aria-labelledby="health-title">
      <div className="panel-heading">
        <div>
          <p className="section-label">System health</p>
          <h2 id="health-title">Component status</h2>
        </div>
      </div>

      <div className="health-list">
        {readings.map((reading) => (
          <div className="health-row" key={reading.component}>
            <StatusIcon status={reading.status} />
            <div>
              <strong>{reading.component}</strong>
              <small>{reading.message}</small>
            </div>
            <span className={`status ${reading.status.toLowerCase()}`}>
              {reading.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function AlertsPanel({ alerts }: { alerts: MaintenanceAlert[] }) {
  return (
    <section className="panel alerts-panel" aria-labelledby="alerts-title">
      <div className="panel-heading">
        <div>
          <p className="section-label">Maintenance alerts</p>
          <h2 id="alerts-title">Open service items</h2>
        </div>
        <span className="alert-count">{alerts.length}</span>
      </div>

      <div className="alert-list">
        {alerts.map((alert) => (
          <article className="alert-item" key={alert.id}>
            <AlertTriangle size={18} />
            <div>
              <strong>{alert.title}</strong>
              <p>{alert.message}</p>
              <small>
                {alert.component} · {alert.status}
              </small>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ReleasePanel() {
  return (
    <section className="panel release-panel" aria-labelledby="release-title">
      <div className="panel-heading">
        <div>
          <p className="section-label">Release 1 scope</p>
          <h2 id="release-title">Alpha prototype readiness</h2>
        </div>
      </div>
      <ul className="release-list">
        <li>
          <CheckCircle2 size={18} />
          Authentication flow prepared for demo.
        </li>
        <li>
          <CheckCircle2 size={18} />
          Backend sample data supports dashboard, health, and alerts.
        </li>
        <li>
          <CheckCircle2 size={18} />
          Testing plan covers login, data display, alerts, and responsive layout.
        </li>
      </ul>
    </section>
  );
}

function StatusIcon({ status }: { status: HealthReading['status'] }) {
  if (status === 'Critical') {
    return <AlertTriangle className="status-icon critical" size={19} />;
  }

  if (status === 'Warning') {
    return <AlertTriangle className="status-icon warning" size={19} />;
  }

  return <CheckCircle2 className="status-icon normal" size={19} />;
}

export default App;
