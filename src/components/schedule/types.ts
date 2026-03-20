export type ScheduleItem = {
  id: number;
  scheduleId: number | null;
  name: string;
  description: string | null;
  startTime: string;
  endTime: string;
  createdAt: string | number;
};

export type PositionedScheduleItem = ScheduleItem & {
  top: number;
  height: number;
};

export type ScheduleFormState = {
  id?: number;
  date: string;
  name: string;
  description: string;
  startTime: string;
  endTime: string;
};
