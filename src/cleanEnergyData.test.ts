import { describe, expect, it } from 'vitest';
import {
  authenticate,
  buildDashboardMetrics,
  buildHealthSummary,
  generateMaintenanceAlerts,
  sampleHealthReadings,
  sampleProductionReadings,
} from './cleanEnergyData';

describe('CleanEnergy Release 1 data behavior', () => {
  it('validates the demo user login', () => {
    expect(authenticate('song.xiao@cleanenergy.demo', 'Release1!')).toEqual({
      id: 'user-song',
      name: 'Song Xiao',
      role: 'Backend Lead',
    });
    expect(authenticate('song.xiao@cleanenergy.demo', 'wrong-password')).toBeNull();
  });

  it('summarizes production readings for dashboard cards', () => {
    const metrics = buildDashboardMetrics(sampleProductionReadings);

    expect(metrics.todayKwh).toBe(42.8);
    expect(metrics.weekKwh).toBe(286);
    expect(metrics.efficiency).toBe(94);
    expect(metrics.co2OffsetKg).toBe(128);
  });

  it('builds health summary with warning and critical counts', () => {
    const summary = buildHealthSummary(sampleHealthReadings);

    expect(summary.overallStatus).toBe('Warning');
    expect(summary.normal).toBe(3);
    expect(summary.warning).toBe(2);
    expect(summary.critical).toBe(1);
  });

  it('generates maintenance alerts from non-normal health readings', () => {
    const alerts = generateMaintenanceAlerts(sampleHealthReadings);

    expect(alerts).toHaveLength(3);
    expect(alerts[0]).toMatchObject({
      severity: 'Critical',
      title: 'Immediate inverter inspection required',
    });
    expect(alerts.map((alert) => alert.status)).toContain('Open');
  });
});
