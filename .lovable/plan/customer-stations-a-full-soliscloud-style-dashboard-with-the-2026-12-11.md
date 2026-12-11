# Customer stations: a full SolisCloud-style dashboard with the ACTES identity

## Goal
Opening any station under «متابعة محطات العملاء» shows everything SolisCloud shows (charts, energy flow, devices, alarms, history), in Arabic with the ACTES colors, logo and fonts.

## Station screen (tabs)
1. **Overview**: live energy-flow animation (panels → inverter → battery / load / grid), current power, today/month/year/total generation, savings and CO₂ avoided, station status and the time of the last update.
2. **Charts**: day view (power curve over the day), month view (daily generation bars), year view (monthly bars), total view (yearly bars), with a date picker and arrows to move between days, months and years. Load, battery, grid import/export and generation can each be switched on or off.
3. **Devices**: inverters, batteries and dataloggers with serial number, model, status, temperature, and DC strings (voltage, current, power for each string), plus AC phase values.
4. **Battery**: state of charge over the day, charge/discharge power, health and temperature.
5. **Alarms**: active and past alarms from Solis, translated into Arabic, with severity and time.
6. **Station info**: capacity, location on a map, installation date, linked customer, and the expected annual output from «دراسة الأداء السنوي».
7. **Simulation vs actual**: a chart comparing actual monthly production with the expected production from the PVGIS-based study, with the performance ratio as a percentage.

## Stations list
Cards for all stations with live status (online / offline / alarm), today's output and capacity, plus search, a status filter and totals across all stations.

## Identity
ACTES logo, red/black palette, Cairo font, light theme, Arabic labels throughout, with no Solis branding.

## Technical details
- `solis.server.ts`: add the SolisCloud endpoints `stationDetail`, `stationDay`, `stationMonth`, `stationYear`, `stationAll`, `inverterList`, `inverterDetail`, `inverterDay`, `alarmList`, `collectorList`, plus battery fields from `inverterDetail`. Requests stay signed on the server.
- New server functions in `monitoring.functions.ts` (admin-guarded): `stationOverview`, `stationChart(range, date)`, `stationDevices`, `stationAlarms`. Short server-side caching (about 60 seconds) keeps calls within Solis rate limits.
- Store a daily history in the existing `system_daily` table, so the comparison against the study works even when Solis history is slow to load.
- UI: rebuild `SystemDashboard.tsx` into tab components under `src/components/monitoring/station/` (Overview, EnergyFlow, Charts using recharts, Devices, Battery, Alarms, Info, Simulation). Each tab registers with `useBackLayer`.
- The same dashboard in read-only form is reused for the customer's «منظومتي».
- Deye stays on its current basic view; it gets the same screens once Deye keys exist.

## Not included
Remote inverter settings and control, which are writes to the device and risky.
