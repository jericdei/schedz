"use client";

import {
  formatHour,
  HOUR_HEIGHT,
  HOURS,
  toMinutes,
} from "@/components/schedule/utils";
import { cn } from "@/lib/utils";
import type { PositionedScheduleItem, ScheduleItem } from "./types";

type DailyScheduleGridProps = {
  items: ScheduleItem[];
  isLoading: boolean;
  onCreateAtHour: (hour: number) => void;
  onEditItem: (item: ScheduleItem) => void;
};

function getPositionedItems(items: ScheduleItem[]): PositionedScheduleItem[] {
  return items.map((item) => {
    const startMinutes = toMinutes(item.startTime);
    const endMinutes = toMinutes(item.endTime);
    const top = (startMinutes / 60) * HOUR_HEIGHT;
    const height = Math.max(
      ((endMinutes - startMinutes) / 60) * HOUR_HEIGHT,
      28,
    );

    return { ...item, top, height };
  });
}

export function DailyScheduleGrid({
  items,
  isLoading,
  onCreateAtHour,
  onEditItem,
}: DailyScheduleGridProps) {
  const positionedItems = getPositionedItems(items);

  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
      <div className="max-h-[75vh] overflow-auto">
        <div className="relative min-w-[720px]">
          <div className="absolute left-16 top-0 right-0 h-full border-l border-zinc-200" />
          {HOURS.map((hour) => (
            <button
              className="grid w-full grid-cols-[4rem_1fr] text-left hover:bg-zinc-50"
              key={hour}
              onClick={() => onCreateAtHour(hour)}
              type="button"
            >
              <div className="h-16 pr-2 pt-1 text-right text-xs text-zinc-500">
                {formatHour(hour)}
              </div>
              <div className="h-16 border-b border-zinc-100" />
            </button>
          ))}

          {isLoading ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/70 text-sm text-zinc-500">
              Loading schedule...
            </div>
          ) : null}

          <div className="pointer-events-none absolute top-0 right-2 left-16 z-10">
            {positionedItems.map((item) => (
              <button
                className={cn(
                  "pointer-events-auto absolute w-[calc(100%-0.5rem)] rounded-md border border-blue-300 bg-blue-100/90 p-2 text-left shadow-sm",
                  "hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                )}
                key={item.id}
                onClick={() => onEditItem(item)}
                style={{
                  top: item.top + 2,
                  height: item.height - 4,
                }}
                type="button"
              >
                <div className="truncate text-sm font-medium text-blue-950">
                  {item.name}
                </div>
                <div className="text-xs text-blue-800">
                  {item.startTime} - {item.endTime}
                </div>
                {item.description ? (
                  <div className="line-clamp-2 text-xs text-blue-900/80">
                    {item.description}
                  </div>
                ) : null}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
