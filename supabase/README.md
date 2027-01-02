# Optional city accounts

The default GitHub Pages build supports offline saves and compressed invitation links and files. No database is needed for these. Recipients can copy the snapshot and it cannot be revoked.

The production build reads public client configuration from .env.production. For a separate deployment, use your own dedicated Free project and all migrations in order. Enable anonymous sign-ins for guest access under Authentication → Sign In / Providers. Guests lose access if they clear browser data. Email confirmation through the default mailer is restricted to team addresses. For testing, set the authentication site URL to the game and allow its redirect URL. Build with VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the environment. Never put a secret or service role key in a browser build.

Google and email sign-ins use the Supabase account ID. Saves are private and include both towns. Local slots retain changes offline. A matching server revision is required to update a city. When the server and device both have new progress, the player chooses which version to keep. Check this with two disposable devices before deploying changes to the sync protocol.

Publishing a city separately makes its read-only postcard available by BH ID. Automatic presence is only returned for accepted friendships, including unpublished cities. Active tabs check in every 40 seconds and expire after 100 seconds. Active signed-in accounts are discoverable through a random sample of opaque player tokens. Discovery excludes existing friendships and pending requests. Tokens grant no access to saves or published city links.

## Google sign-in on GitHub Pages

Use a Web application OAuth client in Google Auth Platform. Set the JavaScript origin to `https://iamguganesh.github.io` and the authorized redirect URI to `https://mgdhjnatjuurhckfabvv.supabase.co/auth/v1/callback`. Store the client ID and secret in the Supabase Google provider settings only. Set the Supabase Site URL and allowed redirect URL to `https://iamguganesh.github.io/blockhouse/`. Enable manual linking to let guests add a previously unused Google identity to their existing account. While the Google app is in testing, add the intended test users under Audience.

The game uses the Supabase PKCE flow and checks account progress before opening the city.
