import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "../lib/supabase";
import type { Database } from "../lib/database.types";
import { useAuth } from "./useAuth";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

interface ProfileContextValue {
  profile: Profile | null;
  loading: boolean;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    (async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      if (data) {
        setProfile(data);
        setLoading(false);
        return;
      }
      // No row exists yet (e.g. account created before the auto-create trigger existed) —
      // create one now so the app always has something to read from and write to.
      const { data: created } = await supabase
        .from("profiles")
        .upsert({ id: user.id, name: (user.user_metadata?.name as string | undefined) || "Rithish" }, { onConflict: "id" })
        .select()
        .single();
      setProfile(created ?? null);
      setLoading(false);
    })();
  }, [user]);

  const updateProfile = async (patch: Partial<Profile>) => {
    if (!user) return;
    setProfile((prev) => ({
      ...(prev ?? {
        id: user.id,
        name: "Rithish",
        currency: "INR",
        theme: "dark",
        avatar_url: null,
        accent_color: "#818cf8",
        sound_enabled: false,
        created_at: new Date().toISOString(),
      }),
      ...patch,
    }));
    // upsert (not update) so this also self-heals if the row is still missing for any reason.
    await supabase.from("profiles").upsert({ id: user.id, ...patch }, { onConflict: "id" });
  };

  return <ProfileContext.Provider value={{ profile, loading, updateProfile }}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used inside ProfileProvider");
  return ctx;
}
