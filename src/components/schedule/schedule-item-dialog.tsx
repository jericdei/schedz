"use client";

import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import type { ScheduleFormState } from "./types";

type ScheduleItemDialogProps = {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  form: ScheduleFormState;
  isSaving: boolean;
  onFormChange: (nextForm: ScheduleFormState) => void;
  onSave: () => Promise<void> | void;
  onDelete: () => Promise<void> | void;
};

export function ScheduleItemDialog({
  open,
  onOpenChange,
  form,
  isSaving,
  onFormChange,
  onSave,
  onDelete,
}: ScheduleItemDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {form.id ? "Edit schedule item" : "Create schedule item"}
          </DialogTitle>
          <DialogDescription>
            {form.id
              ? "Update details for this schedule item."
              : "Add a new item to your selected day."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="schedule-date">Date</Label>
            <Input
              id="schedule-date"
              type="date"
              value={form.date}
              onChange={(event) =>
                onFormChange({
                  ...form,
                  date: event.target.value,
                })
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="schedule-name">Name</Label>
            <Input
              id="schedule-name"
              placeholder="Morning workout"
              value={form.name}
              onChange={(event) =>
                onFormChange({
                  ...form,
                  name: event.target.value,
                })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="schedule-start">Start</Label>
              <Input
                id="schedule-start"
                type="time"
                value={form.startTime}
                onChange={(event) =>
                  onFormChange({
                    ...form,
                    startTime: event.target.value,
                  })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="schedule-end">End</Label>
              <Input
                id="schedule-end"
                type="time"
                value={form.endTime}
                onChange={(event) =>
                  onFormChange({
                    ...form,
                    endTime: event.target.value,
                  })
                }
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="schedule-description">Description</Label>
            <Textarea
              id="schedule-description"
              placeholder="Optional notes..."
              value={form.description}
              onChange={(event) =>
                onFormChange({
                  ...form,
                  description: event.target.value,
                })
              }
            />
          </div>
        </div>

        <DialogFooter className="justify-between">
          {form.id ? (
            <Button
              disabled={isSaving}
              onClick={onDelete}
              type="button"
              variant="ghost"
            >
              <Trash2 className="h-4 w-4 text-red-600" />
              <span className="text-red-600">Delete</span>
            </Button>
          ) : (
            <span />
          )}

          <div className="flex gap-2">
            <Button
              onClick={() => onOpenChange(false)}
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
            <Button disabled={isSaving} onClick={onSave} type="button">
              {isSaving
                ? "Saving..."
                : form.id
                  ? "Save changes"
                  : "Create item"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
