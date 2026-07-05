import { useProfile } from "./useProfile";

export function useSoundPreference() {
  const { profile, updateProfile } = useProfile();
  const soundEnabled = profile?.sound_enabled ?? false;
  const setSoundEnabled = (value: boolean) => updateProfile({ sound_enabled: value });
  return { soundEnabled, setSoundEnabled };
}
