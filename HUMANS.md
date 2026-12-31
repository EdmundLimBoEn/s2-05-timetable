# HUMANS.md — actions only a human can do

- [ ] Get Edmund’s approval before merging the S3-03 Term 1 update. Follow the [rollover steps](README.md#s3-03-term-1-rollover) to check PM2 and import the timetable.
- [ ] Reconnect the timetable MCP server: run `/mcp` in Claude Code (or restart the session). The server itself is verified healthy (handshake ~115ms, 12 tools, token valid); the earlier timeout was a stale connection.
- [ ] Hard-refresh (or tap the SW update bar) on https://testing.timetable.edmundlim.systems so the client picks up `tt-v12`, then check Chrome Task Manager energy vs other tabs.
- [ ] Merge https://github.com/EdmundLimBoEn/s2-05-timetable/pull/24 when testing looks good. Production clients also need a hard refresh for `tt-v12`.

- [ ] Security exercise: retrieve the replacement admin password over SSH from `/root/incident-20261102/admin-recovery.json` on `edmundlim@hackclub.app`. The exposed old passwords and sessions were revoked on both sites. Keep the recovery file private.
- [ ] Hard-refresh all open timetable tabs to replace cached vulnerable JavaScript with `tt-v13-security`; avoid red-team links until refreshed.
