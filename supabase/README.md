# Optional city accounts

The default GitHub Pages build supports offline saves and compressed invitation links and files. No database is needed for these. Recipients can copy the snapshot and it cannot be revoked.

To enable the additional account menu, apply the migration to a dedicated Supabase project, enable email and password authentication, and set the confirmation site URL to the game. Build with VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the environment. Never put a secret or service role key in a browser build.

A player signs in per session and manually publishes one town or backs up the complete save. The private table has no direct client access. The lookup function accepts a bearer code and returns only the published postcard. Stop sharing clears that snapshot. Publishing again reuses the same code. Already downloaded copies stay accessible.

Before enabling in production, verify with two test accounts that each restores only its own backup, anonymous requests can only look up a published snapshot by ID, and stopping sharing disables that lookup. Confirm the backup overwrite and local restore prompts on disposable cities.

Use only a Supabase Free project. Apply both migrations in order. Presence is off until the player explicitly enables it in the account menu. The app sends one check-in every 40 seconds while visible. Only visitors who have a published ID can request that ID's status. The local list requests up to 50 statuses together every 30 seconds while open. A missed check-in expires after 100 seconds. The server never returns account identities or timestamps. Service availability and usage limits can affect status, but local play and static invitations remain independent.
