const root = "https://dashboard.applaunchflow.com/api/v1";
async function get(url, key, request) {
  if (!key?.trim()) throw Error("Missing read-only API key");
  const r = await request(url, {
    headers: { Authorization: "Bearer " + key.trim() },
    redirect: "error",
    signal: AbortSignal.timeout(25000),
  });
  if (!r.ok) throw Error(new URL(url).hostname + " returned HTTP " + r.status);
  return r.json();
}
export async function snapshot(config, request = fetch, now = new Date()) {
  const {
    projectId,
    apiKey,
    store = "app_store",
    revenueCatKey,
    revenueCatProject,
  } = config;
  if (
    !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(projectId) ||
    !["app_store", "google_play"].includes(store)
  )
    throw Error("Invalid project or store");
  if (
    !!revenueCatKey !== !!revenueCatProject ||
    (revenueCatProject && !/^proj[a-z0-9]+$/i.test(revenueCatProject))
  )
    throw Error("Set both RevenueCat credentials or neither");
  const { data } = await get(
    root +
      "/keywords?" +
      new URLSearchParams({ projectId, storeProvider: store }),
    apiKey,
    request,
  );
  if (!Array.isArray(data?.rows)) throw Error("Unexpected keyword response");
  const rows = data.rows.map(
    ({
      keyword,
      country,
      lang,
      position,
      delta7d,
      delta30d,
      latestScrapedAt,
      competitors,
    }) => ({
      keyword,
      country,
      lang,
      position: position ?? null,
      delta7d: delta7d ?? null,
      delta30d: delta30d ?? null,
      latestScrapedAt,
      competitors: (competitors ?? []).map(({ appId, name, position }) => ({
        appId,
        name,
        position: position ?? null,
      })),
    }),
  );
  let revenueCat = null;
  if (revenueCatProject) {
    const result = await get(
      "https://api.revenuecat.com/v2/projects/" +
        revenueCatProject +
        "/metrics/overview",
      revenueCatKey,
      request,
    );
    if (!Array.isArray(result.metrics))
      throw Error("Unexpected RevenueCat response");
    revenueCat = {
      project: revenueCatProject,
      currency: result.currency,
      metrics: result.metrics.map(({ name, unit, period, value }) => ({
        name,
        unit,
        period,
        value,
      })),
    };
  }
  return {
    project_id: projectId,
    store,
    day: now.toISOString().slice(0, 10),
    captured_at: now.toISOString(),
    rows,
    revenue_cat: revenueCat,
  };
}
