# Roadmap
- [x] Reconnect GitHub API and n8n in the newly moved workspace (latest request).
- [ ] Reconnect Firebase Cloud Messaging in the newly moved workspace — blocked: connection card returned connection not found; requires a valid new workspace Firebase connection.
- [x] Show approved Zhamran location and restore verified administrator monitoring automatically; verified both real administrator and anonymous entry on mobile; 28 tests passed.
- [x] Simplify energy-flow paths without shadows or arrows; verified moving particles in live Zhamran on mobile/desktop, dark mode and reduced motion; 10 flow tests passed.
- [x] Improve energy-flow spacing and visible directions; show measured source kW separately from labeled battery charge; verified live Zhamran on mobile/desktop, dark mode and reduced motion (10 flow tests passed).
- [x] Open «متابعة محطات العملاء» without a password, with read-only station access and protected customer contacts/admin actions.
- [x] Rename the Zhamran station to «ظمران سنتر (سعوان - صنعاء)» and prefer the saved ACTES name in station views.
- [x] Reconnect Firebase Cloud Messaging (including web push), GitHub API and n8n afresh after the latest workspace move.
- [x] Enhanced ACTES energy-flow diagram: devices, live particles, measured-source summary, SOC bands and responsive production cards; verified with live Solis readings on mobile/desktop, dark mode and reduced motion.
- [x] Export only the user-path source and its local dependencies as a ZIP, excluding customer data and secrets.
- [x] System monitoring: linking screen, 15-minute readings, «منظومتي» customer screen, alerts, staff list
- [x] Monitoring: Soliscloud (Solis) API keys present and verified — account returns both stations
- [ ] Monitoring: enter Solarman (Deye) API keys — waits on the owner
- [x] Monitoring: opened Zhamran in the preview with live Solis readings and checked every station tab without runtime errors.

- [x] محطات العملاء: محاكاة تدفق الكهرباء أولاً، بطاقات أصغر، تصحيح الخانات، زرّا Solis وDeye
- [x] Restore into new account: code, data, files, connectors, secrets
- [ ] Recreate scheduled jobs (study SMS every minute, daily GitHub backup, 15-min station poll)
