# Daily keyword snapshots for Supabase

Import App Store or Google Play rankings and competitor positions into a private Postgres table.

## Setup

1. Run install.sql in a test Supabase project. Check RLS and service role grants.
2. Copy index.ts and snapshot.mjs to supabase/functions/alf-snapshot/. Set ALF_PROJECT_ID, a project-scoped ALF_API_KEY with content read access, ALF_STORE (app_store or google_play), and ALF_SYNC_TOKEN (generate at least 32 random bytes). Use Supabase function secrets. Never put the service role key in client code.
3. Deploy with `supabase functions deploy alf-snapshot --no-verify-jwt`. This function checks its own Bearer token. Keep JWT verification enabled on other functions.
4. POST to the function URL with Authorization set to Bearer followed by your ALF_SYNC_TOKEN. Check the response day and keyword count. Schedule daily using a private scheduler. Repeated calls for the same project, store and UTC day update the same row.

Optional RevenueCat totals require RC_PROJECT_ID and a secret RC_API_KEY with project overview read access. These metrics apply to a whole project. They cannot attribute purchases to individual keywords.

[AppLaunchFlow](https://www.applaunchflow.com/) · [API guide](https://dashboard.applaunchflow.com/docs/api) · [Store screenshot sizes](https://www.applaunchflow.com/app-store-screenshot-sizes)
