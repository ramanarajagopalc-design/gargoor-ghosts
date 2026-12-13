import { ArrowLeft, Building2, Fish, GraduationCap, Loader2, MessageCircle, Smartphone, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import hero from "@/assets/hero.jpg";
import { Button } from "@/components/ui/button";
import { login, loginDemo, setRole, setState, updateUser, useStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { LogoMark } from "./Logo";
import { Field, bigBtn, inputCls } from "./ui";

const GoogleG = () => (
  <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z" />
    <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.200.8-4.600l-7.900-6.200C1 16.500 0 20.100 0 24s1 7.500 2.600 10.800l7.900-6.200z" />
    <path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.100 1.400-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-7.900 6.200C6.500 42.600 14.600 48 24 48z" />
  </svg>
);

const phoneOk = (v: string) => /^5\d{8}$/.test(v.replace(/\s/g, ""));
const fmtPhone = (v: string) => {
  const d = v.replace(/\s/g, "");
  return `+971 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}`;
};

export function Login() {
  const [mode, setMode] = useState<"home" | "google" | "phone" | "otp">("home");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const nameErr = () => (name.trim().length < 2 ? "Please enter your name." : "");

  function google() {
    const e: Record<string, string> = {};
    if (nameErr()) e["name"] = nameErr();
    if (!/^[^\s@]+@gmail\.com$/i.test(email.trim())) e["email"] = "Enter a Gmail address, like name@gmail.com.";
    setErr(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setTimeout(() => {
      login({ name: name.trim(), email: email.trim().toLowerCase(), phone: null });
      toast.success("Signed in with Google");
    }, 900);
  }

  function sendCode() {
    const e: Record<string, string> = {};
    if (nameErr()) e["name"] = nameErr();
    if (!phoneOk(phone)) e["phone"] = "Enter a UAE mobile number: 9 digits starting with 5.";
    setErr(e);
    if (Object.keys(e).length) return;
    setMode("otp");
    toast("Code sent by SMS", { description: "Demo code: 1234" });
  }

  function verify() {
    if (otp !== "1234") {
      setErr({ otp: "That code isn't right. The demo code is 1234." });
      return;
    }
    login({ name: name.trim(), email: null, phone: fmtPhone(phone) });
    toast.success("Phone number verified");
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background shadow-xl">
      <div className="relative h-[40dvh] min-h-64 overflow-hidden rounded-b-[2.5rem]">
        <img src={hero} alt="Shallow turquoise water and a dhow off Al Dhafra" fetchPriority="high" width={900} height={1200} className="size-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-deep/70 via-deep/5 to-transparent" />
        <div className="absolute inset-x-6 bottom-6 flex items-end gap-3 text-deep-foreground">
          <LogoMark className="size-14 shrink-0 rounded-2xl ring-2 ring-background/40" />
          <div>
            <h1 className="text-3xl leading-none font-semibold">Gargoor Ghosts</h1>
            <p className="mt-1.5 text-sm text-deep-foreground/85">Find lost traps. Earn rewards. Keep Al Dhafra's sea alive.</p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-6 pt-6 pb-8">
        {mode === "home" ? (
          <>
            <h2 className="text-2xl font-semibold">Ahlan wa sahlan</h2>
            <p className="mt-1 text-sm text-muted-foreground">Sign in to report traps, join cleanups and climb the leaderboard.</p>
            <div className="mt-6 space-y-3">
              <button type="button" onClick={() => { setErr({}); setMode("google"); }} className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-input bg-card text-[15px] font-semibold shadow-xs">
                <GoogleG /> Continue with Google (Gmail)
              </button>
              <Button className={bigBtn} onClick={() => { setErr({}); setMode("phone"); }}>
                <Smartphone /> Continue with Phone Number
              </Button>
            </div>
            <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />just looking?<span className="h-px flex-1 bg-border" /></div>
            <Button variant="secondary" className={`${bigBtn} bg-sand text-sand-foreground hover:bg-sand/85`} onClick={() => { loginDemo(); toast.success("Welcome back, Ahmed"); }}>
              Skip to Demo
            </Button>
            <p className="mt-auto pt-8 text-center text-xs text-muted-foreground">A community project for the fishermen, students and businesses of Al Dhafra.</p>
          </>
        ) : (
          <>
            <button type="button" onClick={() => { setMode(mode === "otp" ? "phone" : "home"); setErr({}); setBusy(false); }} className="mb-4 flex items-center gap-1.5 self-start text-sm font-semibold text-muted-foreground">
              <ArrowLeft className="size-4" /> Back
            </button>
            {mode === "google" ? (
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); google(); }} noValidate>
                <div className="flex items-center gap-2.5"><GoogleG /><h2 className="text-2xl font-semibold">Sign in with Google</h2></div>
                <Field label="Your name" error={err["name"]}><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ahmed Al Marri" autoComplete="name" /></Field>
                <Field label="Gmail address" error={err["email"]}><input className={inputCls} type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@gmail.com" autoComplete="email" /></Field>
                <Button type="submit" disabled={busy} className={bigBtn}>{busy ? <><Loader2 className="animate-spin" /> Connecting to Google…</> : "Continue"}</Button>
              </form>
            ) : mode === "phone" ? (
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); sendCode(); }} noValidate>
                <h2 className="text-2xl font-semibold">Your phone number</h2>
                <Field label="Your name" error={err["name"]}><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ahmed Al Marri" autoComplete="name" /></Field>
                <Field label="Mobile number" error={err["phone"]}>
                  <div className="flex gap-2">
                    <span className="grid h-12 place-items-center rounded-2xl border border-input bg-secondary px-3.5 text-[15px] font-semibold">🇦🇪 +971</span>
                    <input className={inputCls} inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, ""))} placeholder="50 123 4567" autoComplete="tel-national" />
                  </div>
                </Field>
                <Button type="submit" className={bigBtn}>Send code</Button>
              </form>
            ) : (
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); verify(); }} noValidate>
                <h2 className="text-2xl font-semibold">Enter the code</h2>
                <p className="text-sm text-muted-foreground">We sent a 4-digit code to {fmtPhone(phone)}. For this demo the code is <b className="text-foreground">1234</b>.</p>
                <Field label="Verification code" error={err["otp"]}>
                  <input className={`${inputCls} text-center text-2xl font-semibold tracking-[0.5em]`} inputMode="numeric" maxLength={4} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} placeholder="••••" autoComplete="one-time-code" />
                </Field>
                <Button type="submit" className={bigBtn}>Verify</Button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const ROLES: { id: Role; name: string; text: string; icon: typeof Fish }[] = [
  { id: "fisher", name: "Fisher", text: "I go to sea and can find and haul traps.", icon: Fish },
  { id: "student", name: "Student", text: "I join cleanups, planting and quizzes.", icon: GraduationCap },
  { id: "company", name: "Company", text: "We adopt traps and sponsor fishermen.", icon: Building2 },
  { id: "public", name: "Public", text: "I want to help and follow along.", icon: Users },
];

export function Onboarding() {
  const s = useStore();
  const [role, pickRole] = useState<Role>("fisher");
  const [wa, setWa] = useState((s.user?.phone ?? "").replace("+971", "").replace(/\s/g, ""));
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const done = () => setState((x) => ({ ...x, onboarding: "done" }));

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background px-6 pt-10 pb-8 shadow-xl">
      <LogoMark className="size-12" />
      {s.onboarding === "role" ? (
        <>
          <h1 className="mt-5 text-3xl font-semibold">Nice to meet you, {s.user?.name.split(" ")[0]}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">How will you take part? You can change this later in your profile.</p>
          <div role="radiogroup" aria-label="Your role" className="mt-6 space-y-3">
            {ROLES.map((r) => (
              <button key={r.id} type="button" role="radio" aria-checked={role === r.id} onClick={() => pickRole(r.id)} className={`flex w-full items-center gap-4 rounded-3xl border-2 p-4 text-left transition-colors ${role === r.id ? "border-primary bg-sea-soft" : "border-border bg-card"}`}>
                <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${role === r.id ? "bg-primary text-primary-foreground" : "bg-secondary"}`}><r.icon className="size-6" /></span>
                <span className="min-w-0"><span className="block font-semibold">{r.name}</span><span className="block text-sm text-muted-foreground">{r.text}</span></span>
              </button>
            ))}
          </div>
          <Button className={`${bigBtn} mt-auto`} onClick={() => setRole(role)}>Continue</Button>
        </>
      ) : (
        <>
          <h1 className="mt-5 text-3xl font-semibold">Link WhatsApp</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Get your report IDs, weigh-in results and prizes as WhatsApp messages, and report traps just by sending a photo.</p>
          <form className="mt-6 space-y-4" noValidate onSubmit={(e) => {
            e.preventDefault();
            if (!sent) {
              if (!phoneOk(wa)) return setErr("Enter a UAE mobile number: 9 digits starting with 5.");
              setErr(""); setSent(true); toast("Code sent on WhatsApp", { description: "Demo code: 1234" });
              return;
            }
            if (code !== "1234") return setErr("That code isn't right. The demo code is 1234.");
            updateUser({ whatsapp: fmtPhone(wa) });
            toast.success("WhatsApp linked");
            done();
          }}>
            <Field label="WhatsApp number" error={!sent ? err : null} hint={s.user?.phone ? "We filled in your sign-in number. Change it if your WhatsApp is different." : ""}>
              <div className="flex gap-2">
                <span className="grid h-12 place-items-center rounded-2xl border border-input bg-secondary px-3.5 text-[15px] font-semibold">+971</span>
                <input className={inputCls} inputMode="numeric" value={wa} disabled={sent} onChange={(e) => setWa(e.target.value.replace(/[^\d\s]/g, ""))} placeholder="50 123 4567" />
              </div>
            </Field>
            {sent ? (
              <Field label="Code from WhatsApp" error={err} hint="Demo code: 1234">
                <input className={`${inputCls} text-center text-2xl font-semibold tracking-[0.5em]`} inputMode="numeric" maxLength={4} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="••••" />
              </Field>
            ) : null}
            <Button type="submit" className={`${bigBtn} bg-whatsapp text-primary-foreground hover:bg-whatsapp/90`}><MessageCircle /> {sent ? "Verify and link" : "Send code on WhatsApp"}</Button>
          </form>
          <Button variant="ghost" className={`${bigBtn} mt-3`} onClick={done}>Not now</Button>
        </>
      )}
    </div>
  );
}
