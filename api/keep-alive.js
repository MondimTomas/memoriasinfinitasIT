// Keep the Supabase project active with a small, read-only database query.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "method_not_allowed" });
  }

  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;

  if (!url || !key) {
    console.error("[keep-alive] Missing Supabase configuration");
    return res.status(500).json({ ok: false, error: "missing_configuration" });
  }

  try {
    const endpoint = new URL("/rest/v1/restaurants", url);
    endpoint.searchParams.set("select", "id");
    endpoint.searchParams.set("limit", "1");

    const headers = { apikey: key, Accept: "application/json" };
    // Legacy anon keys are JWTs; modern publishable keys are not.
    if (key.split(".").length === 3) {
      headers.Authorization = `Bearer ${key}`;
    }

    const response = await fetch(endpoint, {
      method: "GET",
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      console.error("[keep-alive] Supabase request failed", response.status);
      return res.status(502).json({ ok: false, error: "supabase_request_failed" });
    }

    // Consume the response without logging or returning personal data.
    await response.json();
    console.log("[keep-alive] Supabase read succeeded");
    return res.status(200).json({ ok: true, checkedAt: new Date().toISOString() });
  } catch {
    console.error("[keep-alive] Supabase unavailable or timed out");
    return res.status(502).json({ ok: false, error: "supabase_unavailable" });
  }
}
