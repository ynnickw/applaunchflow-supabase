import { snapshot } from "./snapshot.mjs";
Deno.serve(async (req) => {
  const env = (key: string) => Deno.env.get(key);
  const token = env("ALF_SYNC_TOKEN");
  if (
    req.method !== "POST" ||
    !token ||
    token.length < 32 ||
    req.headers.get("authorization") !== "Bearer " + token
  )
    return new Response(null, { status: 403 });
  try {
    const row = await snapshot({
      projectId: env("ALF_PROJECT_ID"),
      apiKey: env("ALF_API_KEY"),
      store: env("ALF_STORE"),
      revenueCatProject: env("RC_PROJECT_ID"),
      revenueCatKey: env("RC_API_KEY"),
    });
    const key = env("SUPABASE_SERVICE_ROLE_KEY");
    if (!key) throw Error();
    const result = await fetch(
      env("SUPABASE_URL") +
        "/rest/v1/alf_daily_snapshots?on_conflict=project_id,store,day",
      {
        method: "POST",
        redirect: "error",
        headers: {
          apikey: key,
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify(row),
      },
    );
    if (!result.ok) throw Error();
    return Response.json({ day: row.day, keywords: row.rows.length });
  } catch {
    return Response.json(
      {
        error: "Snapshot failed. Check API access and database configuration.",
      },
      { status: 502 },
    );
  }
});
