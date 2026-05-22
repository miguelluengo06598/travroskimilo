// ─── Supabase Client (preparado para conexión futura) ───────────────
// Descomenta e instala @supabase/supabase-js cuando tengas credenciales:
//   npm install @supabase/supabase-js
//
// import { createClient } from "@supabase/supabase-js";
// import { Character } from "./types";
//
// const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
// const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
//
// export const supabase = createClient(supabaseUrl, supabaseKey);
//
// export async function fetchCharacters(): Promise<Character[]> {
//   const { data, error } = await supabase
//     .from("characters")
//     .select("*")
//     .order("updatedAt", { ascending: false });
//   if (error) throw error;
//   return data ?? [];
// }
//
// export async function createCharacterDb(character: Character) {
//   const { data, error } = await supabase.from("characters").insert(character).select().single();
//   if (error) throw error;
//   return data;
// }
//
// export async function updateCharacterDb(id: string, character: Partial<Character>) {
//   const { data, error } = await supabase.from("characters").update(character).eq("id", id).select().single();
//   if (error) throw error;
//   return data;
// }
//
// export async function deleteCharacterDb(id: string) {
//   const { error } = await supabase.from("characters").delete().eq("id", id);
//   if (error) throw error;
// }

// Placeholder para TypeScript mientras no hay Supabase:
export const supabase = null;
