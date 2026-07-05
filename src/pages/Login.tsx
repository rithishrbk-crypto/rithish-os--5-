import { FormEvent, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { TextInput } from "../components/ui";
import { PremiumBackground } from "../components/motion";

export function Login() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("Rithish");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmSent, setConfirmSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const result = mode === "signin" ? await signIn(email, password) : await signUp(email, password, name);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (mode === "signup") setConfirmSent(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 font-sans relative">
      <PremiumBackground />
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 mb-8 justify-center">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-400 to-violet-500" />
          <span className="text-sm tracking-[0.2em] text-white/60 uppercase">Rithish OS</span>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-8">
          {confirmSent ? (
            <div className="text-center py-4">
              <p className="text-white text-sm font-medium">Check your inbox</p>
              <p className="text-white/40 text-xs mt-2">
                We sent a confirmation link to {email}. Confirm it, then sign in below.
              </p>
              <button
                onClick={() => {
                  setConfirmSent(false);
                  setMode("signin");
                }}
                className="mt-6 text-xs text-indigo-300 hover:underline"
              >
                Back to sign in
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <h1 className="text-xl font-semibold text-white tracking-tight">
                {mode === "signin" ? "Welcome back" : "Set up Rithish OS"}
              </h1>
              {mode === "signup" && (
                <TextInput
                  className="w-full"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              )}
              <TextInput
                className="w-full"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <TextInput
                className="w-full"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
              {error && <p className="text-red-400 text-xs">{error}</p>}
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-white text-[#050608] font-medium text-sm py-3 hover:bg-white/90 transition-colors disabled:opacity-50"
              >
                {busy ? "Please wait..." : mode === "signin" ? "Sign in" : "Create account"}
              </button>
            </form>
          )}
        </div>

        {!confirmSent && (
          <button
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="w-full text-center text-white/40 hover:text-white/70 text-xs mt-6"
          >
            {mode === "signin" ? "New here? Create an account" : "Already have an account? Sign in"}
          </button>
        )}
      </div>
    </div>
  );
}
