import type { ScheduleFormState, ScheduleItem } from "./types";

export const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
export const HOUR_HEIGHT = 64;

export function formatDateForInput(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function shiftDateByDays(date: string, dayOffset: number) {
  const [year, month, day] = date.split("-").map(Number);
  const nextDate = new Date(year, month - 1, day + dayOffset);
  return formatDateForInput(nextDate);
}

export function formatHour(hour: number) {
  const period = hour < 12 ? "AM" : "PM";
  const twelveHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelveHour}:00 ${period}`;
}

export function toMinutes(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export function normalizeTime(value: string) {
  const match = value.match(/(?:^|T)([01]\d|2[0-3]):([0-5]\d)/);
  if (!match) {
    return null;
  }
  return `${match[1]}:${match[2]}`;
}

export function createDefaultForm(date: string): ScheduleFormState {
  return {
    date,
    name: "",
    description: "",
    startTime: "09:00",
    endTime: "10:00",
  };
}

export function normalizeAndSortScheduleItems(data: ScheduleItem[]) {
  const normalizedItems = data.flatMap((item) => {
    const startTime = normalizeTime(item.startTime);
    const endTime = normalizeTime(item.endTime);

    if (!startTime || !endTime || startTime >= endTime) {
      return [];
    }

    return [
      {
        ...item,
        startTime,
        endTime,
      },
    ];
  });

  return normalizedItems.sort((a, b) => {
    if (a.startTime === b.startTime) {
      return a.endTime.localeCompare(b.endTime);
    }
    return a.startTime.localeCompare(b.startTime);
  });
}
