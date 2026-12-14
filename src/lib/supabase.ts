import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Supabase সংযোগ না থাকলে অ্যাপ লগইন/ডেটা ছাড়া শুধু তথ্য-পেজ দেখাবে;
// সেটআপ সম্পূর্ণ হলে (env ভেরিয়েবল বসালে) পুরো সিস্টেম চালু হবে।
export const isConfigured = Boolean(url && key);
export const supabase = isConfigured ? createClient(url!, key!) : null;

// নতুন অ্যাডমিন অ্যাকাউন্ট তৈরির জন্য আলাদা ক্লায়েন্ট — সুপার অ্যাডমিনের
// নিজের লগইন সেশন যাতে বদলে না যায়।
export function createEphemeralClient() {
  if (!isConfigured) return null;
  return createClient(url!, key!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
