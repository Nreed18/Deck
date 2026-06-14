# TODOS.md

## Deferred work

### TODO-1: SQLite backup cron
**What:** Daily `sqlite3 deck.db .dump > /backup/deck-YYYYMMDD.sql` cron job on Proxmox CT. Keep 7 days.
**Why:** No backup = all cards lost if CT disk fails. Takes 5 minutes to configure when ready.
**Depends on:** CT deployment (Sprint 3)

### TODO-2: API key rotation mechanism
**What:** Document how to rotate the static Bearer token in DECK_API_KEY env var. Script to update .env, restart service, and print reminder to update the Siri Shortcut.
**Why:** If the key leaks, you need to rotate it and update the iOS Shortcut. Without a clear process, you'll forget where the key lives.
**Depends on:** Siri Shortcut setup (Sprint 4)

### (Recycle bin: building in Sprint 1 — not deferred)
