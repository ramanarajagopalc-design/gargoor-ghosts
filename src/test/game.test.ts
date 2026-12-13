import { describe, expect, it } from "vitest";
import { addPoints, available, dailyChallenges, dailyQuiz, leaderboard, myRank, pointsForWeight, redeem, weighTrap } from "@/lib/game";
import type { AppState } from "@/lib/types";

const base = (over: Partial<AppState> = {}): AppState => ({
  v: 1,
  user: { name: "Ahmed Al Marri", role: "fisher", email: null, phone: null, whatsapp: null, license: "", demo: true },
  onboarding: "done",
  theme: "light",
  ai: { provider: "builtin", model: "" },
  points: 1250,
  spent: 0,
  bonus: { quarterly: 0, yearly: 0 },
  base: { traps: 9, kg: 79 },
  streak: 7,
  lastActive: "2026-12-13",
  traps: [{ id: "T1", lat: 24.2, lng: 53.4, zone: "Mirfa", finder: "Ahmed Al Marri", date: new Date().toISOString(), status: "Detected", weightKg: null, photo: null, method: "manual", notes: "", mine: true, queued: false, aiNote: null }],
  sightings: [], activity: [], quiz: null, challengesDone: {}, eventsJoined: [], redemptions: [], crew: [], sticker: "none",
  settings: { notifications: true, location: true }, chat: [], wa: [], stories: [], adoptions: [], sponsorships: [],
  volunteerJoined: [], volunteerLogs: [], dock: [], monthWins: 0,
  ...over,
});

describe("points rules", () => {
  it("an 18 kg trap is worth 45 points", () => {
    expect(pointsForWeight(18)).toBe(45);
  });

  it("the demo user with 1,250 points is #4 this month", () => {
    expect(myRank(base())).toBe(4);
  });

  it("redeeming keeps lifetime points and leaderboard rank, and only lowers the spendable balance", () => {
    const s = base();
    const r = redeem(s, { name: "Fuel Voucher", cost: 500 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state.points).toBe(1250);
    expect(available(r.state)).toBe(750);
    expect(myRank(r.state)).toBe(myRank(s));
    expect(leaderboard(r.state, "monthly").find((x) => x.you)?.points).toBe(1250);
  });

  it("refuses a reward that costs more than the spendable balance", () => {
    const r = redeem(base({ spent: 1000 }), { name: "Fuel Voucher", cost: 500 });
    expect(r.ok).toBe(false);
  });

  it("new points move the user up the leaderboard straight away", () => {
    expect(myRank(addPoints(base(), 200, "test", "challenge"))).toBe(3);
  });

  it("a weigh-in splits trap points with the crew and earns the sticker at 10 verified traps", () => {
    const r = weighTrap(base({ crew: [{ id: "c", contact: "a@b.ae", share: 20 }] }), "T1", 18);
    expect(r.pts).toBe(36);
    expect(r.shared).toBe(9);
    expect(r.state.points).toBe(1286);
    expect(r.state.sticker).toBe("earned");
  });
});

describe("daily rotation", () => {
  it("gives three different questions each day and a different set the next day", () => {
    const a = dailyQuiz(20800).map((q) => q.q);
    const b = dailyQuiz(20801).map((q) => q.q);
    expect(new Set(a).size).toBe(3);
    expect(a).not.toEqual(b);
  });

  it("gives six distinct challenges and changes them the next day", () => {
    const a = dailyChallenges(20800).map((c) => c.id);
    const b = dailyChallenges(20801).map((c) => c.id);
    expect(new Set(a).size).toBe(6);
    expect(a).not.toEqual(b);
  });
});
