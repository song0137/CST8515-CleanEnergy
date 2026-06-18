export type User = {
  id: string;
  name: string;
  role: string;
};

export type ProductionReading = {
  day: string;
  kwh: number;
  efficiency: number;
};

export type HealthStatus = 'Normal' | 'Warning' | 'Critical';
export type AlertSeverity = Exclude<HealthStatus, 'Normal'>;

export type HealthReading = {
  component: string;
  status: HealthStatus;
  message: string;
  checkedAt: string;
};

export type MaintenanceAlert = {
  id: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  status: 'Open' | 'Monitoring';
  component: string;
};

const demoUser = {
  email: 'song.xiao@cleanenergy.demo',
  password: 'Release1!',
  profile: {
    id: 'user-song',
    name: 'Song Xiao',
    role: 'Backend Lead',
  },
};

export const sampleProductionReadings: ProductionReading[] = [
  { day: 'Mon', kwh: 38.2, efficiency: 92 },
  { day: 'Tue', kwh: 40.6, efficiency: 93 },
  { day: 'Wed', kwh: 39.4, efficiency: 91 },
  { day: 'Thu', kwh: 41.8, efficiency: 94 },
  { day: 'Fri', kwh: 42.1, efficiency: 95 },
  { day: 'Sat', kwh: 41.1, efficiency: 94 },
  { day: 'Today', kwh: 42.8, efficiency: 94 },
];

export const sampleHealthReadings: HealthReading[] = [
  {
    component: 'Panel Array A',
    status: 'Normal',
    message: 'Output is within expected range.',
    checkedAt: '2026-06-09 09:15',
  },
  {
    component: 'Panel Array B',
    status: 'Warning',
    message: 'Output is 12% below weekly baseline.',
    checkedAt: '2026-06-09 09:20',
  },
  {
    component: 'Inverter 1',
    status: 'Critical',
    message: 'Temperature is above safe threshold.',
    checkedAt: '2026-06-09 09:25',
  },
  {
    component: 'Battery Storage',
    status: 'Normal',
    message: 'Charge and discharge cycle is stable.',
    checkedAt: '2026-06-09 09:30',
  },
  {
    component: 'Grid Connection',
    status: 'Normal',
    message: 'Connection is stable.',
    checkedAt: '2026-06-09 09:35',
  },
  {
    component: 'Panel Array C',
    status: 'Warning',
    message: 'Dust accumulation may reduce efficiency.',
    checkedAt: '2026-06-09 09:40',
  },
];

export function authenticate(email: string, password: string): User | null {
  if (
    email.trim().toLowerCase() === demoUser.email &&
    password === demoUser.password
  ) {
    return demoUser.profile;
  }

  return null;
}

export function buildDashboardMetrics(readings: ProductionReading[]) {
  const today = readings.at(-1);
  const weekKwh = readings.reduce((total, reading) => total + reading.kwh, 0);
  return {
    todayKwh: roundMetric(today?.kwh ?? 0),
    weekKwh: Math.round(weekKwh),
    efficiency: Math.round(today?.efficiency ?? 0),
    co2OffsetKg: Math.round(weekKwh * 0.447),
  };
}

export function buildHealthSummary(readings: HealthReading[]) {
  const normal = readings.filter((reading) => reading.status === 'Normal').length;
  const warning = readings.filter(
    (reading) => reading.status === 'Warning',
  ).length;
  const critical = readings.filter(
    (reading) => reading.status === 'Critical',
  ).length;

  return {
    normal,
    warning,
    critical,
    overallStatus: critical > 0 ? 'Warning' : warning > 0 ? 'Warning' : 'Normal',
  };
}

export function generateMaintenanceAlerts(
  readings: HealthReading[],
): MaintenanceAlert[] {
  return readings
    .filter(
      (reading): reading is HealthReading & { status: AlertSeverity } =>
        reading.status !== 'Normal',
    )
    .sort((a, b) => statusPriority(b.status) - statusPriority(a.status))
    .map((reading, index) => ({
      id: `alert-${index + 1}`,
      severity: reading.status,
      title:
        reading.status === 'Critical'
          ? 'Immediate inverter inspection required'
          : `${reading.component} maintenance review recommended`,
      message: reading.message,
      status: reading.status === 'Critical' ? 'Open' : 'Monitoring',
      component: reading.component,
    }));
}

function statusPriority(status: HealthStatus) {
  if (status === 'Critical') {
    return 3;
  }
  if (status === 'Warning') {
    return 2;
  }
  return 1;
}

function roundMetric(value: number) {
  return Math.round(value * 10) / 10;
}
