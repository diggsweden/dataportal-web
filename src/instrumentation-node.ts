import type { Agent } from "node:https";

/**
 * Node.js-only part of `instrumentation.ts`, kept in its own module so the
 * Edge build never sees the `node:https` import.
 *
 * Routes outbound `https` module traffic through the egress proxy configured
 * via `HTTP_PROXY` / `HTTP_PROXY_USER` / `HTTP_PROXY_PASS`. The EntryStore SDK
 * (superagent) uses the `https` module without an explicit agent, so it picks
 * up `https.globalAgent`. `fetch` (undici) does not, so in-cluster calls such
 * as GraphQL keep going direct and no `NO_PROXY` handling is needed.
 */
export async function registerNode() {
  const proxyUrl = process.env.HTTP_PROXY;
  if (!proxyUrl) return;

  let proxy: URL;
  try {
    proxy = new URL(proxyUrl);
  } catch {
    console.error("HTTP_PROXY is not a valid URL, outbound proxy not enabled");
    return;
  }

  const user =
    process.env.HTTP_PROXY_USER || decodeURIComponent(proxy.username);
  const pass =
    process.env.HTTP_PROXY_PASS || decodeURIComponent(proxy.password);

  const [{ default: https }, { HttpsProxyAgent }] = await Promise.all([
    import("node:https"),
    import("https-proxy-agent"),
  ]);

  const proxyOptions = {
    protocol: proxy.protocol,
    host: proxy.hostname,
    port: proxy.port,
    ...(user && pass ? { auth: `${user}:${pass}` } : {}),
  };

  // superagent sends `agent: false`, which makes Node build a fresh agent with
  // `new https.globalAgent.constructor()` (no arguments). The subclass bakes
  // the proxy options in so that argument-less construction still works.
  class EnvProxyAgent extends HttpsProxyAgent {
    constructor() {
      super(proxyOptions);
    }
  }

  // `https-proxy-agent@5` doesn't match the newer `http.Agent` surface in
  // `@types/node@20` (same cast as in `app/sitemap.xml/route.ts`).
  (https as { globalAgent: Agent }).globalAgent =
    new EnvProxyAgent() as unknown as Agent;

  console.warn(
    `Outbound https traffic uses proxy ${proxy.hostname}:${proxy.port}` +
      (user && pass ? " (authenticated)" : ""),
  );
}
