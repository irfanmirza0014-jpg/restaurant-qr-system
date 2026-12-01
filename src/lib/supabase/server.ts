import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  // These must be read as plain `process.env.NEXT_PUBLIC_*` expressions.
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

  // Next.js 16: cookies() is asynchronous and must be awaited.
  const cookieStore = await cookies();

  // Always create a new client per request. Never store it in a global variable.
  return createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot write cookies, so this throws there.
          // It is safe to ignore because src/proxy.ts refreshes the session
          // and writes the updated cookies on every request.
        }
      },
    },
  });
}

export type ServerSupabaseClient = Awaited<ReturnType<typeof createClient>>;
