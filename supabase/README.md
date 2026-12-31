# Optional city accounts

The default GitHub Pages build supports offline saves and compressed invitation links and files. No database is needed for these. Recipients can copy the snapshot and it cannot be revoked.

The production build reads public client configuration from .env.production. For a separate deployment, use your own dedicated Free project and both migrations. Enable anonymous sign-ins for guest access under Authentication → Sign In / Providers. Guests lose access if they clear browser data. Email confirmation through the default mailer is restricted to team addresses. For testing, set the authentication site URL to the game and allow its redirect URL. Build with VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the environment. Never put a secret or service role key in a browser build.

The browser keeps the Supabase session across visits. A player signs in and manually publishes one town or backs up the complete save. The private table has no direct client access. The lookup function accepts a bearer code and returns only the published postcard. Stop sharing clears that snapshot. Publishing again reuses the same code. Already downloaded copies stay accessible.

Before enabling in production, verify with two test accounts that each restores only its own backup, anonymous requests can only look up a published snapshot by ID, and stopping sharing disables that lookup. Confirm the backup overwrite and local restore prompts on disposable cities.

Use only a Supabase Free project. Apply both migrations in order. Presence is off until the player explicitly enables it in the account menu. The app sends one check-in every 40 seconds while visible. Only visitors who have a published ID can request that ID's status. The local list requests up to 50 statuses together every 30 seconds while open. A missed check-in expires after 100 seconds. The server never returns account identities or timestamps. Service availability and usage limits can affect status, but local play and static invitations remain independent.

## Google sign-in on GitHub Pages

Use a Web application OAuth client in Google Auth Platform. Set the JavaScript origin to `https://iamguganesh.github.io` and the authorized redirect URI to `https://mgdhjnatjuurhckfabvv.supabase.co/auth/v1/callback`. Store the client ID and secret in the Supabase Google provider settings only. Set the Supabase Site URL and allowed redirect URL to `https://iamguganesh.github.io/blockhouse/`. Enable manual linking to let guests add a previously unused Google identity to their existing account. While the Google app is in testing, add the intended test users under Audience.

The City account menu checks the project’s public provider settings before displaying the Google action. The game saves locally first and uses the Supabase PKCE flow. A successful login opens the local city. Replacing it with a cloud backup always requires a separate Restore action.
