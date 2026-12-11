import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MonitoringAdmin } from "@/components/monitoring/MonitoringAdmin";
const api = vi.hoisted(() => ({ public: vi.fn(), admin: vi.fn(), sync: vi.fn(), mutation: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/monitoring.functions", () => ({ publicSystems: api.public, adminSystems: api.admin, adminSyncSolis: api.sync,
 adminRemoveSystem: api.mutation, adminSaveSystem: api.mutation, adminTestSystem: api.mutation }));
vi.mock("@/lib/use-back-layer", () => ({ useBackLayer: () => {} }));
vi.mock("@/components/monitoring/station/StationView", () => ({ StationView: () => null }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });
it("password-free entry uses only public readings even when staff data is cached", async () => {
 api.public.mockResolvedValue({ systems: [], latest: [], days: [], alerts: [] });
 const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
 client.setQueryData(["admin-systems"], { systems: [{ customer_phone: "private-phone" }] });
 render(<QueryClientProvider client={client}><MonitoringAdmin pw="" readOnly /></QueryClientProvider>);
 await waitFor(() => expect(api.public).toHaveBeenCalledTimes(1));
 expect(api.public.mock.calls[0]).toEqual([]);
 expect(api.admin).not.toHaveBeenCalled();
 expect(api.sync).not.toHaveBeenCalled();
 expect(api.mutation).not.toHaveBeenCalled();
 client.clear();
});
