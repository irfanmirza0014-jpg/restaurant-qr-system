import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  // These must be read as plain `process.env.NEXT_PUBLIC_*` expressions.
  // Next.js replaces them at build time, and dynamic lookups would not work.
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl) {
    throw new Error(
      "Missing environment variable NEXT_PUBLIC_SUPABASE_URL. Add it in Vercel (Project Settings, Environment Variables) and redeploy."
    );
  }

  if (!supabasePublishableKey) {
    throw new Error(
      "Missing environment variable NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Add it in Vercel (Project Settings, Environment Variables) and redeploy."
    );
  }

  return createBrowserClient(supabaseUrl, supabasePublishableKey);
}

export type BrowserSupabaseClient = ReturnType<typeof createClient>;
