import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { isAppLocale } from "@/i18n/routing";
import { EntryStoreRouteResolver } from "@/lib/entrystore/entry-store-route-resolver";
import {
  type PageType,
  type ResolverPageType,
  ROUTE_CONFIG,
  type RouteConfig,
} from "@/lib/entrystore/entrystore-core";
import { EntrystoreProvider } from "@/lib/entrystore/provider";
import { parseEntryStoreRoute } from "@/lib/entrystore/resolve-entry-store-route";
import { getEntryscapeEnv } from "@/lib/entrystore/route-helpers";

interface RenderEntryStoreResourcePageArgs {
  locale: string;
  pageType: ResolverPageType;
  param?: string | string[];
  secondParam?: string;
  body: ReactNode;
  /** Resource URI for `external*` entry points that resolve via `?resource=`. */
  resourceUri?: string;
  /** Appended to vanity redirects, e.g. `/ap`. */
  pathSuffix?: string;
  /** Overrides `pageType` on the provider when the view differs from the resolver. */
  providerPageType?: PageType;
}

/**
 * Shared server flow for EntryStore "resource" pages (concepts, terminology,
 * specifications, data structures). The server only parses the route; store
 * lookups (redirect to the canonical URL, URI → entry) run in the browser via
 * `EntryStoreRouteResolver`, since stage servers can't reach the store.
 */
export async function renderEntryStoreResourcePage({
  locale,
  pageType,
  param,
  secondParam,
  body,
  resourceUri,
  pathSuffix,
  providerPageType,
}: RenderEntryStoreResourcePageArgs) {
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const { env, isSandbox } = await getEntryscapeEnv();
  const baseUrl = isSandbox ? env.SANDBOX_BASE_URL : env.PRODUCTION_BASE_URL;
  const config: RouteConfig = ROUTE_CONFIG[pageType];
  const route = parseEntryStoreRoute(
    { ...config, param, secondParam },
    baseUrl,
    resourceUri,
  );
  const viewPageType = providerPageType ?? pageType;

  if (route.type === "notFound") notFound();

  if (route.type === "resourceUri") {
    return (
      <EntrystoreProvider
        env={env}
        pageType={viewPageType}
        rUri={route.resourceUri}
      >
        {body}
      </EntrystoreProvider>
    );
  }

  // No canonical URL to redirect to: render the entry straight away.
  if (route.type === "entry" && !config.redirectPath) {
    return (
      <EntrystoreProvider
        env={env}
        pageType={viewPageType}
        cid={route.cid}
        eid={route.eid}
      >
        {body}
      </EntrystoreProvider>
    );
  }

  return (
    <EntryStoreRouteResolver
      env={env}
      route={route}
      config={config}
      baseUrl={baseUrl}
      pageType={viewPageType}
      pathSuffix={pathSuffix}
    >
      {body}
    </EntryStoreRouteResolver>
  );
}
