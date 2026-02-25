"use client";

import { format } from "date-fns";
import { Habit, HabitLog } from "@/lib/api";

type TopSectionProps = {
    habits: Habit[];
    todayLogs: Record<string, boolean>;
};

export function TopSection({ habits, todayLogs }: TopSectionProps) {
    const completedToday = Object.values(todayLogs).filter(Boolean).length;
    const totalHabits = habits.length;
    const percentage = totalHabits === 0 ? 0 : Math.round((completedToday / totalHabits) * 100);

    const getMotivationalText = () => {
        if (totalHabits === 0) return "Add a habit to get started";
        if (percentage === 0) return "Let's make today count";
        if (percentage < 50) return "You're on your way!";
        if (percentage < 100) return "Almost there, keep going!";
        return "Perfect day! You crushed it 🔥";
    };

    const circumference = 2 * Math.PI * 20; // radius 20
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <div className="mb-8 flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-neutral-500 mb-1 tracking-wide uppercase">
                    {format(new Date(), "EEEE, MMM d")}
                </p>
                <h2 className="text-2xl font-bold tracking-tight text-foreground">
                    {getMotivationalText()}
                </h2>
            </div>

            <div className="relative flex h-14 w-14 items-center justify-center">
                {/* Background Circle */}
                <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 48 48">
                    <circle
                        cx="24"
                        cy="24"
                        r="20"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        className="text-neutral-100 dark:text-neutral-800"
                    />
                    {/* Progress Circle */}
                    <circle
                        cx="24"
                        cy="24"
                        r="20"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        className="text-indigo-500 transition-all duration-1000 ease-out"
                    />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-xs font-bold text-foreground">{percentage}%</span>
                </div>
            </div>
        </div>
    );
}
