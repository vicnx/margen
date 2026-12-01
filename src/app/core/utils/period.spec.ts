import { getPeriodKey } from './period';

describe('getPeriodKey', () => {
  it('assigns days and months in the supplied time zone', () => {
    const instant = new Date('2026-03-31T22:30:00Z');

    expect(getPeriodKey(instant, 'daily', 'Europe/Madrid')).toBe('2026-04-01');
    expect(getPeriodKey(instant, 'monthly', 'Europe/Madrid')).toBe('2026-04');
    expect(getPeriodKey(instant, 'monthly', 'UTC')).toBe('2026-03');
  });

  it('starts on Monday and uses the ISO week-year around New Year', () => {
    const sundayEvening = new Date('2021-01-03T23:30:00Z');

    expect(getPeriodKey(sundayEvening, 'weekly', 'UTC')).toBe('2020-W53');
    expect(getPeriodKey(sundayEvening, 'weekly', 'Europe/Madrid')).toBe('2021-W01');
    expect(getPeriodKey(new Date('2019-12-30T12:00:00Z'), 'weekly', 'UTC')).toBe('2020-W01');
  });
});
