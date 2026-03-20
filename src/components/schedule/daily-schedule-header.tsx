"use client";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type DailyScheduleHeaderProps = {
  date: string;
  onDateChange: (value: string) => void;
  onPreviousDay: () => void;
  onNextDay: () => void;
  onCreateItem: () => void;
};

export function DailyScheduleHeader({
  date,
  onDateChange,
  onPreviousDay,
  onNextDay,
  onCreateItem,
}: DailyScheduleHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Daily Schedule</h1>
        <p className="text-sm text-zinc-600">
          Plan your day in a calendar-style grid.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button
          onClick={onPreviousDay}
          size="icon"
          type="button"
          variant="outline"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="sr-only">Previous day</span>
        </Button>
        <Input
          className="w-[180px]"
          type="date"
          value={date}
          onChange={(event) => onDateChange(event.target.value)}
        />
        <Button onClick={onNextDay} size="icon" type="button" variant="outline">
          <ChevronRight className="h-4 w-4" />
          <span className="sr-only">Next day</span>
        </Button>
        <Button onClick={onCreateItem}>
          <Plus className="h-4 w-4" />
          New item
        </Button>
      </div>
    </div>
  );
}
