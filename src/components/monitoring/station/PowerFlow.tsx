import { Sun, Home, BatteryCharging, UtilityPole, Fuel, Cpu } from "lucide-react";

type P = { pvKw: number | null; loadKw: number | null; gridKw: number | null; batteryKw: number | null; genKw: number | null; soc: number | null };
const f = (n: number | null | undefined) => (n == null ? "—" : Math.abs(n).toLocaleString("en", { maximumFractionDigits: 2 }));

/** Live SolisCloud-style flow. Signs as SolisCloud sends them: battery < 0 discharging, psum < 0 buying from grid. */
export function PowerFlow({ pvKw, loadKw, gridKw, batteryKw, genKw, soc }: P) {
  const bat = batteryKw ?? 0, grid = gridKw ?? 0, gen = genKw ?? 0;
  // dir: 1 = along the path as drawn, -1 = against it, 0 = idle
  const lines = [
    { k: "pv", d: "M160 62 L160 120", v: pvKw ?? 0, dir: (pvKw ?? 0) > 0 ? 1 : 0, c: "var(--primary)" },
    { k: "load", d: "M190 150 L268 150", v: loadKw ?? 0, dir: (loadKw ?? 0) > 0 ? 1 : 0, c: "var(--foreground)" },
    { k: "grid", d: "M52 150 L130 150", v: grid, dir: grid < 0 ? 1 : grid > 0 ? -1 : 0, c: "oklch(0.6 0.15 250)" },
    { k: "bat", d: "M160 180 L160 238", v: bat, dir: bat > 0 ? 1 : bat < 0 ? -1 : 0, c: "oklch(0.65 0.17 145)" },
  ];
  const speed = (v: number) => `${Math.max(0.5, 2.2 - Math.min(Math.abs(v), 200) / 100)}s`;
  const node = (x: number, y: number, icon: React.ReactNode, l: string, v: string, sub?: string) => (
    <foreignObject x={x - 46} y={y - 32} width={92} height={64}>
      <div className="flex h-full flex-col items-center justify-center rounded-xl border border-border bg-card text-center shadow-sm">
        {icon}<span className="text-[10px] leading-tight text-muted-foreground">{l}</span>
        <b dir="ltr" className="text-xs leading-tight">{v}</b>{sub && <span className="text-[9px] text-muted-foreground">{sub}</span>}
      </div>
    </foreignObject>
  );
  return <figure aria-label="تدفق الطاقة الآن" className="rounded-xl border border-border bg-linear-to-b from-primary/5 to-transparent p-2">
    <svg viewBox="0 0 320 290" className="mx-auto w-full max-w-md" role="img">
      {lines.map((l) => <g key={l.k}>
        <path d={l.d} stroke="var(--border)" strokeWidth={4} strokeLinecap="round" fill="none" />
        {l.dir !== 0 && <path d={l.d} stroke={l.c} strokeWidth={4} strokeLinecap="round" fill="none" strokeDasharray="4 8" className="actes-flow"
          style={{ animation: `actes-flow ${speed(l.v)} linear infinite ${l.dir === 1 ? "normal" : "reverse"}` }} />}
      </g>)}
      {node(160, 150, <Cpu className="h-4 w-4 text-primary" />, "الإنفرتر", "ACTES")}
      {node(160, 32, <Sun className="h-4 w-4 text-primary" />, "الألواح", `${f(pvKw)} kW`)}
      {node(274, 150, <Home className="h-4 w-4" />, "الأحمال", `${f(loadKw)} kW`)}
      {node(46, 150, <UtilityPole className="h-4 w-4" style={{ color: "oklch(0.6 0.15 250)" }} />, grid < 0 ? "الشبكة (شراء)" : grid > 0 ? "الشبكة (تصدير)" : "الشبكة", `${f(gridKw)} kW`)}
      {node(160, 256, <BatteryCharging className="h-4 w-4" style={{ color: "oklch(0.65 0.17 145)" }} />, bat < 0 ? "البطارية (تفريغ)" : bat > 0 ? "البطارية (شحن)" : "البطارية", `${f(batteryKw)} kW`, soc == null ? undefined : `${soc}%`)}
      {gen > 0 && node(46, 256, <Fuel className="h-4 w-4" style={{ color: "oklch(0.7 0.16 70)" }} />, "المولد", `${f(genKw)} kW`)}
    </svg>
  </figure>;
}
