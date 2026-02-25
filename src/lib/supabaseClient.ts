import { createClient } from "@supabase/supabase-js";

// Using hardcoded URL and Anon Key as requested for now.
// In a real application, these should be loaded from environment variables:
// process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseUrl = "https://vcapxdaojpolohxkctgf.supabase.co";
const supabaseAnonKey = "sb_publishable_kGI62HD46qbgy-E4hSgT1Q_cxFplATu";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
