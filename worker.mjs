export default {
  async fetch(request, env) {
    const headers = { "Access-Control-Allow-Origin": "https://ux5r.github.io" };
    if (request.method !== "GET") return new Response(null, { status: 405, headers });
    const query = new URL(request.url).searchParams.get("query")?.trim();
    if (!query || query.length > 100) return new Response(null, { status: 400, headers });
    if (!env.UNSPLASH_ACCESS_KEY) return new Response(null, { status: 503, headers });
    const url = new URL("https://api.unsplash.com/search/photos");
    url.searchParams.set("query", query);
    url.searchParams.set("per_page", "12");
    const response = await fetch(url, {
      headers: { Authorization: "Client-ID " + env.UNSPLASH_ACCESS_KEY, "Accept-Version": "v1" }
    });
    return new Response(response.body, {
      status: response.status,
      headers: { ...headers, "Content-Type": "application/json" }
    });
  }
};
