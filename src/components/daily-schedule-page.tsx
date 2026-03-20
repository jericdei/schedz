"use client";

import { useCallback, useEffect, useState } from "react";

import { DailyScheduleGrid } from "@/components/schedule/daily-schedule-grid";
import { DailyScheduleHeader } from "@/components/schedule/daily-schedule-header";
import { ScheduleItemDialog } from "@/components/schedule/schedule-item-dialog";
import type {
  ScheduleFormState,
  ScheduleItem,
} from "@/components/schedule/types";
import {
  createDefaultForm,
  formatDateForInput,
  normalizeAndSortScheduleItems,
  shiftDateByDays,
} from "@/components/schedule/utils";

export function DailySchedulePage() {
  const [date, setDate] = useState(formatDateForInput(new Date()));
  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState<ScheduleFormState>(createDefaultForm(date));
  const [error, setError] = useState<string | null>(null);

  const loadItems = useCallback(async (nextDate: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/schedule-items?date=${nextDate}`, {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("Failed to load schedule items.");
      }

      const data = (await response.json()) as ScheduleItem[];
      setItems(normalizeAndSortScheduleItems(data));
    } catch {
      setError("Unable to load schedule items.");
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    setForm((prev) => ({ ...prev, date }));
    void loadItems(date);
  }, [date, loadItems]);

  function openCreateDialog(hour?: number) {
    const startHour = hour ?? 9;
    const nextStart = `${String(startHour).padStart(2, "0")}:00`;
    const nextEnd = `${String(Math.min(startHour + 1, 23)).padStart(2, "0")}:00`;

    setForm({
      date,
      name: "",
      description: "",
      startTime: nextStart,
      endTime: nextEnd,
    });
    setIsDialogOpen(true);
  }

  function openEditDialog(item: ScheduleItem) {
    setForm({
      id: item.id,
      date,
      name: item.name,
      description: item.description ?? "",
      startTime: item.startTime,
      endTime: item.endTime,
    });
    setIsDialogOpen(true);
  }

  async function saveItem() {
    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }

    if (form.startTime >= form.endTime) {
      setError("End time must be after start time.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const endpoint = form.id
        ? `/api/schedule-items/${form.id}`
        : "/api/schedule-items";
      const method = form.id ? "PATCH" : "POST";
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: form.date,
          name: form.name.trim(),
          description: form.description.trim(),
          startTime: form.startTime,
          endTime: form.endTime,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save schedule item.");
      }

      setIsDialogOpen(false);
      setForm(createDefaultForm(date));
      await loadItems(date);
    } catch {
      setError("Could not save this schedule item.");
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteItem() {
    if (!form.id) {
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/schedule-items/${form.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete schedule item.");
      }

      setIsDialogOpen(false);
      setForm(createDefaultForm(date));
      await loadItems(date);
    } catch {
      setError("Could not delete this schedule item.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-6">
      <DailyScheduleHeader
        date={date}
        onCreateItem={() => openCreateDialog()}
        onDateChange={setDate}
        onNextDay={() => setDate((prev) => shiftDateByDays(prev, 1))}
        onPreviousDay={() => setDate((prev) => shiftDateByDays(prev, -1))}
      />

      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <DailyScheduleGrid
        isLoading={isLoading}
        items={items}
        onCreateAtHour={openCreateDialog}
        onEditItem={openEditDialog}
      />

      <ScheduleItemDialog
        form={form}
        isSaving={isSaving}
        onDelete={deleteItem}
        onFormChange={setForm}
        onOpenChange={setIsDialogOpen}
        onSave={saveItem}
        open={isDialogOpen}
      />
    </div>
  );
}
