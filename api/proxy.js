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

module.exports = async (req, res) => {
  Object.entries(corsHeaders()).forEach(([key, value]) => {
    res.setHeader(key, value);
  });

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method !== "GET" && req.method !== "POST") {
    res.status(405).send("Method Not Allowed");
    return;
  }

  let targetUrl = null;
  if (req.method === "POST") {
    targetUrl = req.body?.url;
  } else {
    targetUrl = req.query?.url;
  }

  if (!isAllowedTarget(targetUrl)) {
    res.status(400).send("Invalid target URL");
    return;
  }

  const upstream = await fetch(targetUrl, {
    headers: { "User-Agent": USER_AGENT },
  });
  const body = await upstream.text();
  const contentType = upstream.headers.get("content-type");
  if (contentType) {
    res.setHeader("content-type", contentType);
  }
  res.status(upstream.status).send(body);
};
