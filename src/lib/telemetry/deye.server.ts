// Solarman OpenAPI (Deye). The access token is cached per server instance until it expires.
import { createHash } from "node:crypto";
import type { Reading } from "./types";

const BASE = "https://globalapi.solarmanpv.com";
let token: { value: string; until: number } | null = null;
const num = (v: unknown): number | null => { const n = Number(v); return v != null && Number.isFinite(n) ? n : null; };

async function accessToken(): Promise<string> {
  if (token && token.until > Date.now()) return token.value;
  const appId = process.env["SOLARMAN_APP_ID"], appSecret = process.env["SOLARMAN_APP_SECRET"];
  const email = process.env["SOLARMAN_EMAIL"], password = process.env["SOLARMAN_PASSWORD"];
  if (!appId || !appSecret || !email || !password) throw new Error("بيانات Solarman غير مضافة");
  const res = await fetch(`${BASE}/account/v1.0/token?appId=${encodeURIComponent(appId)}&language=en`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ appSecret, email, password: createHash("sha256").update(password).digest("hex") }),
  });
  const out = (await res.json()) as { success?: boolean; msg?: string; access_token?: string; expires_in?: string };
  if (!res.ok || !out.access_token) throw new Error(`Solarman: ${out.msg ?? res.status}`);
  token = { value: out.access_token, until: Date.now() + (Number(out.expires_in) || 3600) * 1000 - 60_000 };
  return token.value;
}

/** `stationId` is the Solarman plant (station) id. */
export async function deyeReading(stationId: string): Promise<Reading> {
  const res = await fetch(`${BASE}/station/v1.0/realTime?language=en`, {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `bearer ${await accessToken()}` },
    body: JSON.stringify({ stationId: Number(stationId) }),
  });
  const d = (await res.json()) as Record<string, unknown>;
  if (!res.ok || d["success"] === false) throw new Error(`Solarman: ${String(d["msg"] ?? res.status)}`);
  const kw = (v: unknown) => { const n = num(v); return n == null ? null : n / 1000; };
  const ts = num(d["lastUpdateTime"]);
  return {
    ts: new Date(ts ? ts * 1000 : Date.now()).toISOString(),
    pvKw: kw(d["generationPower"]),
    loadKw: kw(d["usePower"]),
    gridKw: kw(d["gridPower"] ?? d["purchasePower"]),
    soc: num(d["batterySoc"]),
    batteryV: null,
    dayPvKwh: num(d["generationValue"]),
    faults: [],
  };
}
