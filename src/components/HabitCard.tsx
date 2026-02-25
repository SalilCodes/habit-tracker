"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { Check, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { Habit } from "@/lib/api";

type HabitCardProps = {
    habit: Habit;
    isCompleted: boolean;
    onToggle: (habitId: string, isCurrentlyCompleted: boolean) => void;
};

export const HabitCard = memo(function HabitCard({ habit, isCompleted, onToggle }: HabitCardProps) {
    return (
        <motion.div
            layout
            className={cn(
                "group flex w-full items-center justify-between rounded-[16px] p-4 transition-all duration-300 border",
                isCompleted
                    ? "bg-indigo-50/50 border-indigo-100 dark:bg-indigo-950/20 dark:border-indigo-900/40"
                    : "bg-white border-neutral-100 dark:bg-neutral-900 dark:border-neutral-800"
            )}
        >
            <div className="flex flex-col">
                <span className={cn(
                    "text-base font-semibold transition-colors duration-300",
                    isCompleted ? "text-indigo-900 dark:text-indigo-300" : "text-foreground"
                )}>
                    {habit.name}
                </span>
                <div className="mt-1 flex items-center gap-1">
                    <Flame className={cn(
                        "h-3.5 w-3.5",
                        habit.current_streak > 0 ? "text-orange-500" : "text-neutral-300 dark:text-neutral-600"
                    )} />
                    <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                        {habit.current_streak} streak
                    </span>
                </div>
            </div>

            <motion.button
                whileTap={{ scale: 0.85 }}
                whileHover={{ scale: 1.05 }}
                onClick={() => onToggle(habit.id, isCompleted)}
                className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-[14px] transition-all duration-300 shadow-sm",
                    isCompleted
                        ? "bg-indigo-500 text-white shadow-indigo-500/20"
                        : "bg-neutral-100 text-neutral-400 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-500 dark:hover:bg-neutral-700"
                )}
            >
                <motion.div
                    initial={false}
                    animate={{
                        scale: isCompleted ? 1 : 0.8,
                        opacity: isCompleted ? 1 : 0.5,
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                    {isCompleted ? <Check className="h-6 w-6" strokeWidth={3} /> : <div className="h-4 w-4 rounded-full bg-neutral-300/50 dark:bg-neutral-600/50" />}
                </motion.div>
            </motion.button>
        </motion.div>
    );
});
