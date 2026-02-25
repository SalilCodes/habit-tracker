"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Loader2 } from "lucide-react";

type FloatingAddActionProps = {
    onAddHabit: (name: string) => Promise<void>;
};

export function FloatingAddAction({ onAddHabit }: FloatingAddActionProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [habitName, setHabitName] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!habitName.trim()) return;

        setLoading(true);
        try {
            await onAddHabit(habitName.trim());
            setHabitName("");
            setIsOpen(false);
        } catch (error) {
            // Error is handled/alerted by the parent, just stop spinning
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
                        onClick={() => setIsOpen(false)}
                    />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ y: "100%", opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: "100%", opacity: 0 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="fixed bottom-0 left-0 right-0 z-50 rounded-t-[24px] bg-white p-6 pb-12 shadow-2xl dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800"
                    >
                        <div className="mx-auto w-12 h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-700 mb-6" />

                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold tracking-tight text-foreground">New Habit</h2>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="rounded-full p-2 bg-neutral-100 text-neutral-500 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            <input
                                type="text"
                                autoFocus
                                placeholder="E.g., Read for 20 minutes"
                                value={habitName}
                                onChange={(e) => setHabitName(e.target.value)}
                                className="w-full rounded-[16px] bg-neutral-50 px-5 py-4 text-base outline-none transition-all placeholder:text-neutral-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 dark:bg-neutral-800 dark:focus:bg-neutral-950"
                                required
                            />
                            <button
                                type="submit"
                                disabled={loading || !habitName.trim()}
                                className="flex w-full items-center justify-center rounded-[16px] bg-indigo-500 px-5 py-4 text-base font-semibold text-white transition-transform active:scale-[0.98] disabled:opacity-50 mt-2"
                            >
                                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Save Habit"}
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileTap={{ scale: 0.9 }}
                whileHover={{ scale: 1.05 }}
                onClick={() => setIsOpen(true)}
                className="fixed bottom-8 right-8 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500 text-white shadow-[0_8px_30px_rgb(99,102,241,0.4)] transition-colors hover:bg-indigo-600"
            >
                <Plus className="h-6 w-6" strokeWidth={3} />
            </motion.button>
        </>
    );
}
