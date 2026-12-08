import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const configured = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/** Sin sesión: contenido público y formularios. */
export const publicDb = () => createClient(url(), key(), { auth: { persistSession: false } });

/** Con la sesión del usuario; RLS decide qué puede ver. */
export async function userDb() {
  const store = await cookies();
  return createServerClient(url(), key(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); }
        catch { /* Server Components no pueden escribir cookies; lo hace middleware.ts */ }
      },
    },
  });
}

export async function requireUser() {
  if (!configured()) redirect("/login?error=setup");
  const db = await userDb();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  return { db, user };
}

export async function requireAdmin() {
  const { db, user } = await requireUser();
  const { data } = await db.rpc("is_admin");
  if (data !== true) redirect("/dashboard");
  return { db, user };
}
