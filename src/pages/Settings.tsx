import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Card, TextInput } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useProfile } from "../hooks/useProfile";
import { ACCENT_PRESETS } from "../hooks/useAccent";
import { useSoundPreference } from "../hooks/useSoundPreference";

export function SettingsPage() {
  const { user } = useAuth();
  const { profile, updateProfile } = useProfile();
  const { soundEnabled, setSoundEnabled } = useSoundPreference();

  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [customHex, setCustomHex] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name);
    setCurrency(profile.currency);
    setAvatarUrl(profile.avatar_url ?? "");
  }, [profile]);

  const save = async () => {
    await updateProfile({ name, currency, avatar_url: avatarUrl.trim() || null });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight">Settings</h1>
        <p className="text-white/50 text-sm mt-1">Profile and preferences</p>
      </div>

      <Card className="p-5 space-y-4 max-w-md">
        <div className="flex items-center gap-3">
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className="w-12 h-12 rounded-full object-cover border border-white/10" />
          ) : (
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-medium"
              style={{ background: "linear-gradient(135deg, var(--accent), var(--accent-strong))" }}
            >
              {(name || "R").charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1">
            <label className="text-xs text-white/40 block mb-1.5">Profile photo URL</label>
            <TextInput
              className="w-full"
              placeholder="https://... (a link, not an upload)"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-white/40 block mb-1.5">Name</label>
          <TextInput className="w-full" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-white/40 block mb-1.5">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-white/30"
          >
            <option value="INR">INR ₹</option>
            <option value="USD">USD $</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-white/40 block mb-1.5">Email</label>
          <p className="text-white/50 text-sm">{user?.email}</p>
        </div>
        <button onClick={save} className="rounded-xl bg-white text-[#050608] text-sm font-medium px-4 py-2.5 hover:bg-white/90">
          {saved ? "Saved" : "Save changes"}
        </button>
      </Card>

      <Card className="p-5 space-y-4 max-w-md">
        <div>
          <label className="text-xs text-white/40 block mb-2">Accent color</label>
          <div className="flex items-center gap-2 flex-wrap">
            {ACCENT_PRESETS.map((p) => (
              <button
                key={p.hex}
                onClick={() => updateProfile({ accent_color: p.hex })}
                className="w-8 h-8 rounded-full flex items-center justify-center border border-white/10"
                style={{ background: p.hex }}
                title={p.name}
              >
                {profile?.accent_color === p.hex && <Check className="w-4 h-4 text-black/70" />}
              </button>
            ))}
            <div className="flex items-center gap-1">
              <input
                type="color"
                value={customHex || profile?.accent_color || "#818cf8"}
                onChange={(e) => {
                  setCustomHex(e.target.value);
                  updateProfile({ accent_color: e.target.value });
                }}
                className="w-8 h-8 rounded-full border border-white/10 bg-transparent cursor-pointer"
                title="Custom color"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <div>
            <p className="text-sm text-white/80">Sound on task complete</p>
            <p className="text-white/30 text-xs mt-0.5">A quiet pop when you check something off</p>
          </div>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="w-10 h-6 rounded-full relative transition-colors shrink-0"
            style={{ background: soundEnabled ? "var(--accent)" : "rgba(255,255,255,0.1)" }}
          >
            <span
              className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all"
              style={{ left: soundEnabled ? "18px" : "2px" }}
            />
          </button>
        </div>
      </Card>
    </div>
  );
}
