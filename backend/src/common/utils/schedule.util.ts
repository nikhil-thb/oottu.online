import { ExceptionType, ListingStatus, ScheduleFrequency } from '@prisma/client';

export const INDIA_TZ = 'Asia/Kolkata';

export interface ScheduleLike {
  frequency: ScheduleFrequency;
  daysOfWeek: number[];
  startDate: Date | string;
  endDate: Date | string | null;
  startTime: string;
  endTime: string;
  timezone?: string;
  isActive?: boolean;
}

export interface ExceptionLike {
  exceptionDate: Date | string;
  type: ExceptionType;
  startTime?: string | null;
  endTime?: string | null;
}

export interface LocalDateTimeParts {
  dateStr: string; // YYYY-MM-DD
  timeStr: string; // HH:mm
  dayOfWeek: number; // 0=Sun..6=Sat
}

export function getLocalParts(date: Date = new Date(), timeZone: string = INDIA_TZ): LocalDateTimeParts {
  const dateFmt = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const dateStr = dateFmt.format(date);

  const timeFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const rawTime = timeFmt.format(date);
  const timeStr = rawTime.startsWith('24:') ? `00:${rawTime.slice(3)}` : rawTime;

  const weekdayFmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
  });
  const wkMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const dayOfWeek = wkMap[weekdayFmt.format(date)] ?? 0;

  return { dateStr, timeStr, dayOfWeek };
}

export function toDateStr(d: Date | string): string {
  if (typeof d === 'string') return d.slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export function getDayOfWeekForDateStr(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function isTimeInRange(current: string, start: string, end: string): boolean {
  if (end >= start) {
    return current >= start && current <= end;
  }
  // Overnight window (e.g. 22:00 - 02:00)
  return current >= start || current <= end;
}

export function matchesScheduleOnDate(
  schedule: ScheduleLike,
  dateStr: string,
  exceptions: ExceptionLike[] = [],
): { active: boolean; startTime: string; endTime: string } {
  if (schedule.isActive === false) {
    return { active: false, startTime: schedule.startTime, endTime: schedule.endTime };
  }

  const exception = exceptions.find((e) => toDateStr(e.exceptionDate) === dateStr);
  if (exception) {
    if (exception.type === ExceptionType.CANCELLED || exception.type === ExceptionType.COMPLETED) {
      return { active: false, startTime: schedule.startTime, endTime: schedule.endTime };
    }
    if (exception.type === ExceptionType.EXTRA) {
      return {
        active: true,
        startTime: exception.startTime || schedule.startTime,
        endTime: exception.endTime || schedule.endTime,
      };
    }
  }

  const startStr = toDateStr(schedule.startDate);
  const endStr = schedule.endDate ? toDateStr(schedule.endDate) : null;
  if (dateStr < startStr) return { active: false, startTime: schedule.startTime, endTime: schedule.endTime };
  if (endStr && dateStr > endStr) return { active: false, startTime: schedule.startTime, endTime: schedule.endTime };

  const dow = getDayOfWeekForDateStr(dateStr);

  switch (schedule.frequency) {
    case ScheduleFrequency.ONE_TIME:
      return {
        active: dateStr === startStr,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
      };
    case ScheduleFrequency.DAILY:
      return { active: true, startTime: schedule.startTime, endTime: schedule.endTime };
    case ScheduleFrequency.WEEKDAYS:
      return {
        active: dow >= 1 && dow <= 5,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
      };
    case ScheduleFrequency.WEEKLY: {
      const targetDays =
        schedule.daysOfWeek.length > 0
          ? schedule.daysOfWeek
          : [getDayOfWeekForDateStr(startStr)];
      return {
        active: targetDays.includes(dow),
        startTime: schedule.startTime,
        endTime: schedule.endTime,
      };
    }
    case ScheduleFrequency.CUSTOM:
      return {
        active: schedule.daysOfWeek.includes(dow),
        startTime: schedule.startTime,
        endTime: schedule.endTime,
      };
    default:
      return { active: false, startTime: schedule.startTime, endTime: schedule.endTime };
  }
}

export type AvailabilityLabel =
  | 'AVAILABLE_NOW'
  | 'AVAILABLE_TODAY'
  | 'UPCOMING'
  | 'SCHEDULED'
  | 'EXPIRED'
  | 'UNAVAILABLE';

export function computeListingAvailability(
  status: ListingStatus,
  schedules: ScheduleLike[],
  exceptions: ExceptionLike[] = [],
  now: Date = new Date(),
  timeZone: string = INDIA_TZ,
): {
  label: AvailabilityLabel;
  isAvailableToday: boolean;
  isAvailableNow: boolean;
  todayWindow: { startTime: string; endTime: string } | null;
} {
  if (status === ListingStatus.EXPIRED) {
    return { label: 'EXPIRED', isAvailableToday: false, isAvailableNow: false, todayWindow: null };
  }
  if (
    status !== ListingStatus.PUBLISHED_UNVERIFIED &&
    status !== ListingStatus.VERIFIED
  ) {
    return { label: 'UNAVAILABLE', isAvailableToday: false, isAvailableNow: false, todayWindow: null };
  }

  const local = getLocalParts(now, timeZone);

  for (const s of schedules) {
    const match = matchesScheduleOnDate(s, local.dateStr, exceptions);
    if (match.active) {
      const nowOpen = isTimeInRange(local.timeStr, match.startTime, match.endTime);
      return {
        label: nowOpen ? 'AVAILABLE_NOW' : local.timeStr < match.startTime ? 'AVAILABLE_TODAY' : 'SCHEDULED',
        isAvailableToday: true,
        isAvailableNow: nowOpen,
        todayWindow: { startTime: match.startTime, endTime: match.endTime },
      };
    }
  }

  // Check if there is any future one-time or recurring start date
  const hasFuture = schedules.some((s) => {
    if (s.isActive === false) return false;
    const endStr = s.endDate ? toDateStr(s.endDate) : null;
    if (s.frequency === ScheduleFrequency.ONE_TIME) {
      const startStr = toDateStr(s.startDate);
      return startStr > local.dateStr;
    }
    return !endStr || endStr >= local.dateStr;
  });

  return {
    label: hasFuture ? 'UPCOMING' : 'EXPIRED',
    isAvailableToday: false,
    isAvailableNow: false,
    todayWindow: null,
  };
}

export function isOneTimeListingExpired(
  schedules: ScheduleLike[],
  now: Date = new Date(),
  timeZone: string = INDIA_TZ,
): boolean {
  if (schedules.length === 0) return false;
  const local = getLocalParts(now, timeZone);

  return schedules.every((s) => {
    const startStr = toDateStr(s.startDate);
    const endStr = s.endDate ? toDateStr(s.endDate) : startStr;
    if (endStr < local.dateStr) return true;
    if (endStr === local.dateStr && local.timeStr > s.endTime && s.endTime >= s.startTime) {
      return true;
    }
    return false;
  });
}
