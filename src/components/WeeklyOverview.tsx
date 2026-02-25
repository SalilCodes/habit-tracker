"use client";

import { useMemo } from "react";
import { format, subDays, isSameDay, parseISO } from "date-fns";
import { Check } from "lucide-react";
import { Habit, HabitLog } from "@/lib/api";
import { cn } from "@/lib/utils";

type WeeklyOverviewProps = {
    habits: Habit[];
    logs: HabitLog[];
    todayDateIso: string;
};

export function WeeklyOverview({ habits, logs, todayDateIso }: WeeklyOverviewProps) {
    // Generate the last 7 days including today
    const last7Days = useMemo(() => {
        const today = parseISO(todayDateIso);
        return Array.from({ length: 7 })
            .map((_, i) => {
                const d = subDays(today, 6 - i);
                return {
                    date: d,
                    iso: format(d, "yyyy-MM-dd"),
                    dayName: format(d, "EEEE").charAt(0),
                };
            });
    }, [todayDateIso]);

    return (
        <div className="w-full mt-6 mb-24 overflow-x-auto rounded-[16px] bg-white p-4 shadow-sm border border-neutral-100 dark:bg-neutral-900/50 dark:border-neutral-800">
            <div className="mb-4">
                <h3 className="text-sm font-semibold tracking-wide text-foreground">Weekly Overview</h3>
            </div>

            <div className="min-w-max">
                {/* Header Row */}
                <div className="flex mb-2">
                    <div className="w-24 shrink-0" />
                    <div className="flex flex-1 gap-2">
                        {last7Days.map((day) => (
                            <div key={day.iso} className="flex-1 min-w-[32px] text-center">
                                <span className={cn(
                                    "text-xs font-medium",
                                    day.iso === todayDateIso ? "text-indigo-500 font-bold" : "text-neutral-400"
                                )}>
                                    {day.dayName}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Habits Rows */}
                <div className="space-y-3">
                    {habits.map((habit) => (
                        <div key={habit.id} className="flex items-center">
                            <div className="w-24 shrink-0 truncate pr-2 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                {habit.name}
                            </div>
                            <div className="flex flex-1 gap-2">
                                {last7Days.map((day) => {
                                    const isCompleted = logs.some(
                                        (log) => log.habit_id === habit.id && log.completed_date === day.iso
                                    );

                                    return (
                                        <div
                                            key={`${habit.id}-${day.iso}`}
                                            className="flex flex-1 min-w-[32px] justify-center"
                                        >
                                            <div className={cn(
                                                "flex h-6 w-6 items-center justify-center rounded-full transition-colors",
                                                isCompleted
                                                    ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400"
                                                    : "bg-neutral-50 dark:bg-neutral-800/50"
                                            )}>
                                                {isCompleted && <Check className="h-3 w-3" strokeWidth={3} />}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                    {habits.length === 0 && (
                        <div className="text-center text-xs text-neutral-400 py-4">No habits added yet.</div>
                    )}
                </div>
            </div>
        </div>
    );
}
