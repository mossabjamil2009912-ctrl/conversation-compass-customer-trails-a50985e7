import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminSyncSolis, adminRemoveSystem, adminSaveSystem, adminSystems, adminTestSystem, publicSystems } from "@/lib/monitoring.functions";
import { BRANDS, type Brand } from "@/lib/telemetry/types";
import { useBackLayer } from "@/lib/use-back-layer";
import { SystemDashboard } from "./SystemDashboard";
import { StationView } from "./station/StationView";
import { attentionRank, lastContact, measuredTotal } from "./station/station-analytics";

type Filter = "all" | "ok" | "alert" | "offline";

/** Staff: link customers' inverters and see every system's state. */
export function MonitoringAdmin({ pw, readOnly = false }: { pw: string; readOnly?: boolean }) {
  const qc = useQueryClient();
  const list = useServerFn(adminSystems), test = useServerFn(adminTestSystem), save = useServerFn(adminSaveSystem), remove = useServerFn(adminRemoveSystem), sync = useServerFn(adminSyncSolis);
  const [syncMsg, setSyncMsg] = useState("");
  const publicList = useServerFn(publicSystems);
  const q = useQuery({ queryKey: [readOnly ? "public-systems" : "admin-systems"], queryFn: () => readOnly ? publicList() : list({ data: { pw } }), refetchInterval: 180_000 });
  const [adding, setAdding] = useState(false), [open, setOpen] = useState<string | null>(null), [filter, setFilter] = useState<Filter>("all"), [brandF, setBrandF] = useState<Brand | "all">("all");
  const [form, setForm] = useState({ name: "", phone: "", brand: "deye" as Brand, stationId: "", serial: "", expected: "", tariff: "" });
  const [msg, setMsg] = useState(""), [search, setSearch] = useState("");
  useBackLayer(adding || open !== null, () => { setAdding(false); setOpen(null); });
  const link = { pw, brand: form.brand, stationId: form.stationId, serial: form.serial };
  const tryIt = useMutation({ mutationFn: () => test({ data: link }), onSuccess: (r) => setMsg(r.ok ? `تم الاتصال ✓ — الإنتاج الآن ${r.reading.pvKw ?? "—"} kW، البطارية ${r.reading.soc ?? "—"}٪` : `فشل الاتصال: ${r.error}`) });
  const keep = useMutation({
    mutationFn: () => save({ data: { ...link, phone: form.phone, name: form.name, expectedDailyKwh: form.expected ? Number(form.expected) : null, tariff: Number(form.tariff) || 0 } }),
    onSuccess: () => { setAdding(false); setMsg(""); void qc.invalidateQueries({ queryKey: ["admin-systems"] }); },
    onError: (e) => setMsg(e instanceof Error ? e.message : "تعذر الحفظ"),
  });
  const del = useMutation({ mutationFn: (id: string) => remove({ data: { pw, id } }), onSuccess: () => { setOpen(null); void qc.invalidateQueries({ queryKey: ["admin-systems"] }); } });
  // Auto-sync SolisCloud stations every 3 minutes while this screen is open (owner removed the manual button).
  useQuery({ queryKey: ["solis-autosync"], enabled: !readOnly, queryFn: async () => { const r = await sync({ data: { pw } }); setSyncMsg(r.ok ? "" : r.error); if (r.ok && r.added) void qc.invalidateQueries({ queryKey: ["admin-systems"] }); return r.ok; }, refetchInterval: 180_000 });
  const d = q.data;
  const stateOf = (id: string, seen: string | null): Filter => d?.alerts.some((a) => a.system_id === id) ? "alert" : seen && Date.now() - Date.parse(seen) < 6 * 3.6e6 ? "ok" : "offline";
  const label: Record<Filter, string> = { all: "الكل", ok: "تعمل", alert: "تنبيه", offline: "غير متصلة" };
  const rows = (d?.systems ?? []).filter((s) => (filter === "all" || stateOf(s.id, s.last_seen_at) === filter) && (brandF === "all" || s.brand === brandF) && (!search || `${s.customer_name} ${s.customer_phone} ${s.station_id}`.includes(search.trim()))).sort((a, b) => attentionRank(stateOf(a.id, a.last_seen_at), d?.alerts.some(x => x.system_id === a.id && x.kind === "fault") ?? false) - attentionRank(stateOf(b.id, b.last_seen_at), d?.alerts.some(x => x.system_id === b.id && x.kind === "fault") ?? false) || a.customer_name.localeCompare(b.customer_name, "ar"));
  const totalPower = measuredTotal((d?.systems ?? []).map(s => d?.latest.find(r => r.system_id === s.id)?.pv_kw));
  const totalDay = measuredTotal((d?.systems ?? []).map(s => d?.latest.find(r => r.system_id === s.id)?.day_pv_kwh));
  const value = (n: number | null | undefined, unit: string) => n == null || !Number.isFinite(n) ? "—" : `${n.toLocaleString("en", { maximumFractionDigits: 1 })} ${unit}`;
  const sel = d?.systems.find((s) => s.id === open);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });
  return <div dir="rtl" className="mx-auto grid w-full max-w-2xl gap-3 p-3">
    <div className="flex flex-wrap items-center gap-2">
      {!readOnly && <Button onClick={() => { setAdding(true); setMsg(""); }}>ربط منظومة عميل</Button>}
      <select aria-label="الحالة" value={filter} onChange={(e) => setFilter(e.target.value as Filter)} className="h-7 rounded-full border border-input bg-background px-2 text-xs">{(Object.keys(label) as Filter[]).map((k) => <option key={k} value={k}>{label[k]}</option>)}</select>
    </div>
    <div role="group" aria-label="الماركة" className="flex gap-1.5">
      {(["solis", "deye"] as Brand[]).map((b) => { const on = brandF === b, n = (d?.systems ?? []).filter((s) => s.brand === b).length; return <button key={b} type="button" aria-pressed={on} onClick={() => setBrandF(on ? "all" : b)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50"}`}><span dir="ltr">{b === "solis" ? "Solis" : "Deye"}</span><span className={`rounded-full px-1.5 text-[10px] ${on ? "bg-primary-foreground/20" : "bg-muted"}`}>{n}</span></button>; })}
    </div>
    <Input aria-label="بحث" placeholder={readOnly ? "بحث باسم المحطة" : "بحث باسم المحطة أو الجوال"} value={search} onChange={(e) => setSearch(e.target.value)} />
    {d && <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
      {([["المحطات", d.systems.length, "all"], ["تعمل", d.systems.filter((s) => stateOf(s.id, s.last_seen_at) === "ok").length, "ok"], ["تنبيه", d.systems.filter((s) => stateOf(s.id, s.last_seen_at) === "alert").length, "alert"], ["متوقفة", d.systems.filter((s) => stateOf(s.id, s.last_seen_at) === "offline").length, "offline"]] as const).map(([l, n, k]) => <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={`rounded-xl border px-1 py-1 ${filter === k ? "border-primary" : "border-border"}`}><p className="text-[10px] text-muted-foreground">{l}</p><b className="text-xs">{n}</b></button>)}
      <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 border-y border-border py-3 sm:col-span-4"><span><span className="block text-xs text-muted-foreground">إجمالي آخر توليد لحظي مقاس</span><b className="text-xl" dir="ltr">{value(totalPower, "kW")}</b></span><span><span className="block text-xs text-muted-foreground">إجمالي إنتاج اليوم المسجل</span><b className="text-lg" dir="ltr">{value(totalDay, "kWh")}</b></span><p className="w-full text-start text-[11px] text-muted-foreground">بحسب آخر قراءة لكل محطة · القيم غير المكتملة تظهر —</p></div>
    </div>}
    {syncMsg && <p role="status" className="text-sm">{syncMsg}</p>}
    {q.isLoading ? <p role="status" className="text-sm text-muted-foreground">جارٍ التحميل...</p> : q.isError ? <p role="alert" className="text-sm text-destructive">تعذر التحميل</p>
      : rows.length === 0 ? <p className="text-sm text-muted-foreground">لا توجد منظومات مربوطة بعد</p>
      : rows.map((s) => { const st = stateOf(s.id, s.last_seen_at), r = d?.latest.find(x => x.system_id === s.id), alerts = (d?.alerts ?? []).filter(x => x.system_id === s.id); return <div key={s.id} className="overflow-hidden rounded-lg border border-border bg-card">
        <Button variant="ghost" onClick={() => setOpen(s.id)} className="!grid h-auto w-full gap-3 whitespace-normal rounded-none p-3 text-start">
          <span className="flex w-full items-start justify-between gap-2"><span className="min-w-0"><span className="block break-words text-sm font-bold">{s.customer_name || s.customer_phone}</span><span className="block text-xs text-muted-foreground">{s.brand === "deye" ? "Deye" : "Solis"} · {s.station_id}</span></span><span className={`shrink-0 rounded-md px-2 py-1 text-[11px] ${st === "alert" ? "text-destructive bg-destructive/10" : st === "ok" ? "text-primary bg-primary/10" : "text-muted-foreground bg-muted"}`}>{label[st]}</span></span>
          <span className="grid w-full grid-cols-3 gap-2 border-t border-border pt-3">{[["إنتاج اليوم", value(r?.day_pv_kwh, "kWh")], ["التوليد اللحظي", value(r?.pv_kw, "kW")], ["شحن البطارية", value(r?.soc, "%")]].map(([l, v]) => <span key={l} className="min-w-0"><span className="block text-[11px] font-normal text-muted-foreground">{l}</span><b className="block text-sm" dir="ltr">{v}</b></span>)}</span>
          <span className="w-full text-[11px] font-normal text-muted-foreground">{lastContact(r?.ts ?? s.last_seen_at)}</span>
        </Button>
        {alerts.length > 0 && <div className="border-t border-border px-3 py-2 text-xs text-destructive">{alerts.map(a => <p key={a.id} className="break-words">{a.detail || a.kind}</p>)}</div>}
      </div>; })}
    {adding && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={() => setAdding(false)}>
      <div className="grid w-full max-w-sm gap-2 rounded-2xl bg-background p-4" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-bold">ربط منظومة عميل</h2>
        <Input aria-label="اسم العميل" placeholder="اسم العميل" value={form.name} onChange={set("name")} />
        <Input aria-label="جوال العميل" placeholder="جوال العميل (77xxxxxxx)" inputMode="tel" value={form.phone} onChange={set("phone")} />
        <select aria-label="ماركة الإنفرتر" value={form.brand} onChange={set("brand")} className="h-9 rounded-md border border-input bg-background px-2 text-sm">{BRANDS.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}</select>
        <Input aria-label="رقم المحطة" placeholder={form.brand === "deye" ? "رقم المحطة في Solarman" : "رقم المحطة في Soliscloud"} value={form.stationId} onChange={set("stationId")} />
        {form.brand === "solis" && <Input aria-label="الرقم التسلسلي للإنفرتر" placeholder="الرقم التسلسلي للإنفرتر (SN)" value={form.serial} onChange={set("serial")} />}
        <Input aria-label="الإنتاج المتوقع يومياً" placeholder="الإنتاج المتوقع يومياً kWh (من دراسة الأداء)" inputMode="decimal" value={form.expected} onChange={set("expected")} />
                {msg && <p role="status" className="text-sm">{msg}</p>}
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" disabled={!form.stationId || tryIt.isPending} onClick={() => tryIt.mutate()}>{tryIt.isPending ? "جارٍ..." : "اختبار الربط"}</Button>
          <Button disabled={!form.stationId || !form.phone || keep.isPending} onClick={() => keep.mutate()}>حفظ</Button>
        </div>
      </div>
    </div>}
    {sel && d && <div className="fixed inset-0 z-50 overflow-y-auto bg-background p-4">
      <div className="mx-auto grid max-w-2xl gap-3">
        <div className="flex items-center justify-between"><h2 className="font-bold">{sel.customer_name || sel.customer_phone}</h2><Button variant="ghost" onClick={() => setOpen(null)}>إغلاق</Button></div>
        {sel.brand === "solis"
          ? <StationView systemId={sel.id} pw={pw} publicRead={readOnly} name={sel.customer_name || sel.station_id} customer={sel.customer_phone || undefined} tariff={Number(sel.tariff_per_kwh)} expectedDaily={sel.expected_daily_kwh == null ? null : Number(sel.expected_daily_kwh)} />
          : <SystemDashboard id={sel.id} data={d} tariff={Number(sel.tariff_per_kwh)} expected={sel.expected_daily_kwh == null ? null : Number(sel.expected_daily_kwh)} />}
        {!readOnly && <Button variant="destructive" onClick={() => { if (confirm("إلغاء ربط هذه المنظومة؟")) del.mutate(sel.id); }}>إلغاء الربط</Button>}
      </div>
    </div>}
  </div>;
}
