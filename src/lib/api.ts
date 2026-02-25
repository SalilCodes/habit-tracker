import { supabase } from "./supabaseClient";

export type Profile = {
    id: string; // references auth.users
    email: string | null;
    created_at: string;
};

export type Habit = {
    id: string;
    user_id: string;
    name: string;
    current_streak: number;
    created_at: string;
};

export type HabitLog = {
    id: string;
    habit_id: string;
    user_id: string;
    completed_date: string; // YYYY-MM-DD local timezone
    created_at: string;
};

// ============================================================================
// PROFILE OPERATIONS
// ============================================================================

export async function ensureProfileExists(userId: string, email: string | undefined): Promise<void> {
    const { error } = await supabase
        .from("profiles")
        .upsert([{ id: userId }], { onConflict: "id" });

    if (error) {
        console.error("Error ensuring profile exists:", error.message, error.details, error.hint, error.code);
    }
}

// ============================================================================
// HABIT OPERATIONS
// ============================================================================

export async function fetchHabits(userId: string): Promise<Habit[]> {
    const { data, error } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: true });

    if (error) {
        console.error("Error fetching habits:", error.message, error.details, error.hint, error.code);
        throw new Error(error.message || JSON.stringify(error));
    }

    return data || [];
}

export async function fetchHabitById(habitId: string): Promise<Habit | null> {
    const { data, error } = await supabase
        .from("habits")
        .select("*")
        .eq("id", habitId)
        .single();

    if (error) {
        console.error(`Error fetching habit ${habitId}:`, error);
        return null;
    }

    return data;
}

export async function addHabit(userId: string, name: string): Promise<Habit | null> {
    const { data, error } = await supabase
        .from("habits")
        .insert([{ user_id: userId, name }])
        .select()
        .single();

    if (error) {
        console.error("Error adding habit:", error);
        throw new Error(error.message);
    }

    return data;
}

// ============================================================================
// HABIT LOG (STREAK) OPERATIONS
// ============================================================================

/**
 * Returns today's date adjusted to the user's local timezone in YYYY-MM-DD format.
 */
export function getLocalDateISO(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

export async function fetchHabitLogsForDateRange(userId: string, startDate: string, endDate: string): Promise<HabitLog[]> {
    const { data, error } = await supabase
        .from("habit_logs")
        .select("*")
        .eq("user_id", userId)
        .gte("completed_date", startDate)
        .lte("completed_date", endDate);

    if (error) {
        console.error("Error fetching habit logs:", error.message, error.details, error.hint, error.code);
        throw new Error(error.message || JSON.stringify(error));
    }

    return data || [];
}

export async function checkHabitCompletionForDate(habitId: string, userId: string, dateIso: string): Promise<boolean> {
    const { count, error } = await supabase
        .from("habit_logs")
        .select("*", { count: "exact", head: true })
        .eq("habit_id", habitId)
        .eq("user_id", userId)
        .eq("completed_date", dateIso);

    if (error) {
        console.error("Error checking habit completion:", error);
        return false;
    }

    return (count || 0) > 0;
}

/**
 * STRICT REQUIREMENT:
 * Mark completion -> INSERT into habit_logs
 * Never update current_streak manually.
 * The trigger in Postgres handles streak update.
 */
export async function toggleHabitCompletion(
    habitId: string,
    userId: string,
    dateIso: string,
    isCurrentlyCompleted: boolean
): Promise<{ success: boolean; updatedHabit: Habit | null }> {

    if (isCurrentlyCompleted) {
        // Untoggle: DELETE the log
        const { error } = await supabase
            .from("habit_logs")
            .delete()
            .eq("habit_id", habitId)
            .eq("user_id", userId)
            .eq("completed_date", dateIso);

        if (error) {
            console.error("Error removing habit log:", error);
            throw new Error(error.message);
        }
    } else {
        // Toggle: INSERT the log
        const { error } = await supabase
            .from("habit_logs")
            .insert([{ habit_id: habitId, user_id: userId, completed_date: dateIso }]);

        if (error) {
            console.error("Error adding habit log:", error);
            throw new Error(error.message);
        }
    }

    // Await response and refetch to get the updated streak calculated by Postgres
    const updatedHabit = await fetchHabitById(habitId);
    return { success: true, updatedHabit };
}
