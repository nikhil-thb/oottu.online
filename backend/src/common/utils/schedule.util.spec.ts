import { ExceptionType, ListingStatus, ScheduleFrequency } from '@prisma/client';
import {
  computeListingAvailability,
  isOneTimeListingExpired,
  isTimeInRange,
  matchesScheduleOnDate,
} from './schedule.util';

describe('schedule.util (Asia/Kolkata)', () => {
  it('handles normal and overnight time ranges', () => {
    expect(isTimeInRange('12:30', '12:00', '14:00')).toBe(true);
    expect(isTimeInRange('14:30', '12:00', '14:00')).toBe(false);
    expect(isTimeInRange('23:30', '22:00', '02:00')).toBe(true);
    expect(isTimeInRange('01:00', '22:00', '02:00')).toBe(true);
    expect(isTimeInRange('12:00', '22:00', '02:00')).toBe(false);
  });

  it('matches daily, weekday, weekly, and one-time schedules', () => {
    const daily = {
      frequency: ScheduleFrequency.DAILY,
      daysOfWeek: [],
      startDate: '2026-01-01',
      endDate: null,
      startTime: '12:00',
      endTime: '14:00',
    };
    expect(matchesScheduleOnDate(daily, '2026-12-28').active).toBe(true);
    expect(
      matchesScheduleOnDate(daily, '2026-12-28', [
        { exceptionDate: '2026-12-28', type: ExceptionType.CANCELLED },
      ]).active,
    ).toBe(false);

    // 2026-12-28 is a Monday (day 1)
    const weekdays = { ...daily, frequency: ScheduleFrequency.WEEKDAYS };
    expect(matchesScheduleOnDate(weekdays, '2026-12-28').active).toBe(true);
    // 2026-12-27 is a Sunday (day 0)
    expect(matchesScheduleOnDate(weekdays, '2026-12-27').active).toBe(false);

    const custom = {
      ...daily,
      frequency: ScheduleFrequency.CUSTOM,
      daysOfWeek: [0, 3], // Sun, Wed
    };
    expect(matchesScheduleOnDate(custom, '2026-12-27').active).toBe(true);
    expect(matchesScheduleOnDate(custom, '2026-12-28').active).toBe(false);
  });

  it('computes AVAILABLE_NOW accurately in IST', () => {
    // 2026-12-28T07:00:00Z == 2026-12-28 12:30 IST
    const now = new Date('2026-12-28T07:00:00Z');
    const daily = {
      frequency: ScheduleFrequency.DAILY,
      daysOfWeek: [],
      startDate: '2026-01-01',
      endDate: null,
      startTime: '12:00',
      endTime: '14:00',
    };
    const res = computeListingAvailability(ListingStatus.VERIFIED, [daily], [], now);
    expect(res.label).toBe('AVAILABLE_NOW');
    expect(res.isAvailableNow).toBe(true);
    expect(res.isAvailableToday).toBe(true);
  });

  it('never marks EXPIRED listings as available', () => {
    const daily = {
      frequency: ScheduleFrequency.DAILY,
      daysOfWeek: [],
      startDate: '2026-01-01',
      endDate: null,
      startTime: '12:00',
      endTime: '14:00',
    };
    const res = computeListingAvailability(
      ListingStatus.EXPIRED,
      [daily],
      [],
      new Date('2026-12-28T07:00:00Z'),
    );
    expect(res.label).toBe('EXPIRED');
    expect(res.isAvailableToday).toBe(false);
    expect(res.isAvailableNow).toBe(false);
  });

  it('detects expired one-time events in IST', () => {
    const oneTime = {
      frequency: ScheduleFrequency.ONE_TIME,
      daysOfWeek: [],
      startDate: '2026-12-28',
      endDate: '2026-12-28',
      startTime: '12:00',
      endTime: '14:00',
    };
    // 13:00 IST (07:30Z) -> still active
    expect(isOneTimeListingExpired([oneTime], new Date('2026-12-28T07:30:00Z'))).toBe(false);
    // 15:00 IST (09:30Z) -> expired
    expect(isOneTimeListingExpired([oneTime], new Date('2026-12-28T09:30:00Z'))).toBe(true);
  });
});
