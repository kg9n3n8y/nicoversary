const ALLOWED_ORIGIN_PREFIX = "https://snapshot.search.nicovideo.jp/";
const USER_AGENT = "Nicoversary/1.0 (https://kg9n3n8y.github.io/nicoversary/)";

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

function isAllowedTarget(url) {
  return typeof url === "string" && url.startsWith(ALLOWED_ORIGIN_PREFIX);
}

async function proxyRequest(targetUrl) {
  const upstream = await fetch(targetUrl, {
    method: "GET",
    headers: {
      "User-Agent": USER_AGENT,
    },
  });

  const headers = new Headers(corsHeaders());
  const contentType = upstream.headers.get("content-type");
  if (contentType) {
    headers.set("content-type", contentType);
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers,
  });
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    if (request.method !== "GET" && request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405, headers: corsHeaders() });
    }

    let targetUrl = null;
    if (request.method === "POST") {
      try {
        const body = await request.json();
        targetUrl = body?.url;
      } catch {
        return new Response("Invalid JSON body", { status: 400, headers: corsHeaders() });
      }
    } else {
      targetUrl = new URL(request.url).searchParams.get("url");
    }

    if (!isAllowedTarget(targetUrl)) {
      return new Response("Invalid target URL", { status: 400, headers: corsHeaders() });
    }

    return proxyRequest(targetUrl);
  },
};
