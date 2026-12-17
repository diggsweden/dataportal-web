import createNextIntlPlugin from "next-intl/plugin";

/** @type {import('next').NextConfig} */

const baseHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "X-XSS-Protection",
    value: "1; mode=block",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), geolocation=(), microphone=()",
  },
  {
    key: "Access-Control-Allow-Origin",
    value:
      "https://www.dataportal.se https://webbanalys.digg.se https://cdn.screen9.com",
  },
];

const csp = [
  {
    key: "Content-Security-Policy",
    value: `frame-ancestors 'none';`,
  },
];

// `createNextIntlPlugin` wires the App Router message loader
// (`i18n/request.ts`). We intentionally do NOT set Next's native `i18n`
// option here: it's incompatible with the App Router and `next-intl` logs a
// warning when both are present. Locale routing is handled entirely by
// `next-intl` + the `app/[locale]/` tree.
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const coreNextConfig = {
  turbopack: {
    rules: {
      "*.svg": {
        loaders: ["@svgr/webpack"],
        as: "*.js",
      },
    },
    resolveAlias: {
      "swagger-client/es/resolver/strategies/openapi-3-1-apidom":
        "swagger-client/es/resolver/strategies/openapi-3-0",
    },
  },
  // Keep Node-only deps out of the browser bundle. `winston` and the
  // logstash transport import `net`/`tls`/`fs`; with Turbopack default in
  // Next 16 there's no implicit `resolve.fallback: false` shim, so they
  // crash the build when transitively imported from `pages/_error.tsx`.
  serverExternalPackages: ["winston", "@alfalab/winston3-logstash-transport"],
  productionBrowserSourceMaps: false,
  env: {
    REVALIDATE_INTERVAL: process.env.REVALIDATE_INTERVAL,
  },

  staticPageGenerationTimeout: 240,

  images: {
    remotePatterns: [
      // No `protocol`: in the cluster the gateway hands the optimizer an
      // `http://` URL to the internal Strapi service, locally it is `https`.
      { hostname: process.env.IMAGE_DOMAIN || "localhost" },
      { protocol: "https", hostname: "bcdn.screen9.com" },
    ],
    // The Strapi service resolves to a private cluster IP, which Next 16
    // refuses by default. `remotePatterns` still limits sources to that host.
    dangerouslyAllowLocalIP: true,
    deviceSizes: [640, 1080, 1200, 1920],
    imageSizes: [128, 384],
    dangerouslyAllowSVG: true,
    minimumCacheTTL: 604800,
  },

  async redirects() {
    return [
      // The concept search moved to /data-structures (DIGG-622). Redirect the
      // search index only — concept detail pages stay under /concepts/:id.
      // `localePrefix: "as-needed"` means sv is unprefixed and en is /en/*.
      {
        source: "/concepts",
        destination: "/data-structures",
        permanent: true,
      },
      {
        source: "/en/concepts",
        destination: "/en/data-structures",
        permanent: true,
      },
      {
        source: "/fortroendemodellen",
        destination: "https://fortroendemodellen.dataportal.se/",
        permanent: true,
      },
      {
        source: "/fortroendemodellen/:path*",
        destination: "https://fortroendemodellen.dataportal.se/:path*",
        permanent: true,
      },
    ];
  },

  async headers() {
    return [
      {
        source: "/__ENV.js",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/:path*.woff2",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/manifest.json",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/(.*)",
        headers: [...baseHeaders, ...csp],
      },
      {
        source: "/",
        headers: [...baseHeaders, ...csp],
      },
    ];
  },
};

export default withNextIntl(coreNextConfig);
