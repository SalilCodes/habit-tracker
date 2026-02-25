"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Habit, HabitLog, fetchHabits, fetchHabitLogsForDateRange, toggleHabitCompletion, addHabit, getLocalDateISO, ensureProfileExists } from "@/lib/api";
import { TopSection } from "@/components/TopSection";
import { HabitCard } from "@/components/HabitCard";
import { WeeklyOverview } from "@/components/WeeklyOverview";
import { FloatingAddAction } from "@/components/FloatingAddAction";
import { subDays, format, parseISO } from "date-fns";
import { Loader2, LogOut } from "lucide-react";

export default function Dashboard() {
    const [sessionUser, setSessionUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [habits, setHabits] = useState<Habit[]>([]);
    const [logs, setLogs] = useState<HabitLog[]>([]);

    // Quick lookup for today's completed habits: { habitId: boolean }
    const [todayLogs, setTodayLogs] = useState<Record<string, boolean>>({});

    const todayDateIso = getLocalDateISO();
    const router = useRouter();

    useEffect(() => {
        let mounted = true;

        async function loadData() {
            try {
                const { data: { session } } = await supabase.auth.getSession();

                if (!session) {
                    router.push("/login");
                    return;
                }

                if (mounted) {
                    setSessionUser(session.user);

                    // Ensure profile row exists to satisfy foreign key constraints
                    await ensureProfileExists(session.user.id, session.user.email);

                    // Fetch habits and recent logs (last 7 days)
                    const fetchedHabits = await fetchHabits(session.user.id);
                    setHabits(fetchedHabits);

                    const lastWeek = format(subDays(parseISO(todayDateIso), 6), "yyyy-MM-dd");
                    const fetchedLogs = await fetchHabitLogsForDateRange(session.user.id, lastWeek, todayDateIso);
                    setLogs(fetchedLogs);

                    // Initialize todayLogs quick lookup
                    const todayCompletions: Record<string, boolean> = {};
                    fetchedLogs.forEach((log: HabitLog) => {
                        if (log.completed_date === todayDateIso) {
                            todayCompletions[log.habit_id] = true;
                        }
                    });
                    setTodayLogs(todayCompletions);
                }
            } catch (error) {
                console.error("Dashboard data load error:", error);
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        }

        loadData();

        return () => {
            mounted = false;
        };
    }, [router, todayDateIso]);

    const handleToggleHabit = useCallback(async (habitId: string, isCurrentlyCompleted: boolean) => {
        if (!sessionUser) return;

        // Optimistic UI update
        setTodayLogs((prev) => ({
            ...prev,
            [habitId]: !isCurrentlyCompleted,
        }));

        // Also optimistically update logs array for Weekly Overview
        if (isCurrentlyCompleted) {
            setLogs((prev) => prev.filter(log => !(log.habit_id === habitId && log.completed_date === todayDateIso)));
        } else {
            setLogs((prev) => [
                ...prev,
                { id: `opt-${Date.now()}`, habit_id: habitId, user_id: sessionUser.id, completed_date: todayDateIso, created_at: new Date().toISOString() }
            ]);
        }

        try {
            const { success, updatedHabit } = await toggleHabitCompletion(
                habitId,
                sessionUser.id,
                todayDateIso,
                isCurrentlyCompleted
            );

            if (success && updatedHabit) {
                // Refetch complete habit data to ensure current_streak is accurate as calculated by DB
                setHabits((currentHabits) =>
                    currentHabits.map((h) => (h.id === habitId ? updatedHabit : h))
                );
            }
        } catch (error) {
            console.error("Failed to toggle habit:", error);
            // Rollback optimistic update
            setTodayLogs((prev) => ({
                ...prev,
                [habitId]: isCurrentlyCompleted,
            }));

            if (isCurrentlyCompleted) {
                setLogs((prev) => [
                    ...prev,
                    { id: `opt-rollback-${Date.now()}`, habit_id: habitId, user_id: sessionUser.id, completed_date: todayDateIso, created_at: new Date().toISOString() }
                ]);
            } else {
                setLogs((prev) => prev.filter(log => !(log.habit_id === habitId && log.completed_date === todayDateIso)));
            }
        }
    }, [sessionUser, todayDateIso]);

    const handleAddHabit = useCallback(async (name: string) => {
        if (!sessionUser) return;

        try {
            // Server-side insertion and then update state
            const newHabit = await addHabit(sessionUser.id, name);
            if (newHabit) {
                setHabits((prev) => [...prev, newHabit]);
            }
        } catch (error) {
            console.error("Failed to add habit:", error);
            alert(`Failed to add habit. Check console for details. Error: ${error instanceof Error ? error.message : String(error)}`);
            throw error; // Re-throw so FloatingAddAction knows it failed and can stop loading
        }
    }, [sessionUser]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/login");
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background pb-10">
            <header className="flex justify-between items-center p-4 max-w-2xl mx-auto">
                <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                    <span className="font-bold text-lg text-indigo-500">H</span>
                </div>
                <button
                    onClick={handleLogout}
                    className="rounded-full p-2.5 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
                    aria-label="Logout"
                >
                    <LogOut className="h-5 w-5" />
                </button>
            </header>

            <main className="mx-auto max-w-2xl px-4 pt-6">
                <TopSection habits={habits} todayLogs={todayLogs} />

                <div className="space-y-3">
                    {habits.map((habit) => (
                        <HabitCard
                            key={habit.id}
                            habit={habit}
                            isCompleted={!!todayLogs[habit.id]}
                            onToggle={handleToggleHabit}
                        />
                    ))}
                    {habits.length === 0 && (
                        <div className="rounded-[16px] border border-dashed border-neutral-300 p-8 text-center dark:border-neutral-800">
                            <p className="text-sm font-medium text-neutral-500">
                                You have no habits yet. Hit the + button to start.
                            </p>
                        </div>
                    )}
                </div>

                <WeeklyOverview habits={habits} logs={logs} todayDateIso={todayDateIso} />
            </main>

            <FloatingAddAction onAddHabit={handleAddHabit} />
        </div>
    );
}
