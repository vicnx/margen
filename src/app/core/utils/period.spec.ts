import { getCalendarWeekStart, getPeriodKey, shiftCalendarDate } from './period';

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

describe('shiftCalendarDate', () => {
  it('navigates calendar periods across month and year boundaries', () => {
    expect(shiftCalendarDate('2026-03-31', 'monthly', -1)).toBe('2026-02-01');
    expect(shiftCalendarDate('2026-12-30', 'weekly', 1)).toBe('2027-01-06');
    expect(shiftCalendarDate('2026-01-01', 'daily', -1)).toBe('2025-12-31');
  });
});

describe('getCalendarWeekStart', () => {
  it('finds the Monday of an ISO week that spans two years', () => {
    expect(getCalendarWeekStart('2021-01-03')).toBe('2020-12-28');
  });
});
