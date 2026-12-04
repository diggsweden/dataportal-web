import type { RedirectConfig } from "@/types/global";
import { includeLangInPath } from "@/utilities/check-lang";
import type { EntrystoreService } from "./entrystore.service";

/**
 * Route shapes that need no EntryStore request. Anything requiring a lookup
 * (`entry` with a redirect to check, `lookup`) is resolved in the browser by
 * `EntryStoreRouteResolver`: stage servers can't reach the store.
 */
export type ParsedRoute =
  | { type: "notFound" }
  | { type: "resourceUri"; resourceUri: string }
  | { type: "entry"; cid: string; eid: string }
  | { type: "lookup"; resourceUri: string };

export type BrowserResolution =
  | { type: "redirect"; url: string }
  | { type: "render" }
  | { type: "notFound" };

/** Parses the route params without touching the network. */
export function parseEntryStoreRoute(
  config: RedirectConfig,
  baseUrl: string,
  resourceUri?: string,
): ParsedRoute {
  const param = config.param || null;

  // Catch-all routes ([...param]) encode a URI: /http/host/path
  if (Array.isArray(param)) {
    const scheme = param[0];
    if (scheme !== "http" && scheme !== "https") return { type: "notFound" };
    return {
      type: "lookup",
      resourceUri: `${scheme}://${param.slice(1).join("/")}`,
    };
  }

  if (param) {
    // `cid_eid`, e.g. `182_147` or `sniDemo_22`. Context ids are not always
    // numeric, so key off the entry id (always numeric).
    const separator = param.lastIndexOf("_");
    const eid = separator > 0 ? param.slice(separator + 1) : "";
    if (/^\d+$/.test(eid)) {
      return { type: "entry", cid: param.slice(0, separator), eid };
    }

    // A resourceUri can only be built when the page declares a pathPrefix.
    if (!config.pathPrefix) return { type: "notFound" };

    const pathSuffix = config.secondParam
      ? `${param}/${config.secondParam}`
      : param;
    return {
      type: "resourceUri",
      resourceUri: `${baseUrl}${config.pathPrefix}/${pathSuffix}`,
    };
  }

  return resourceUri ? { type: "lookup", resourceUri } : { type: "notFound" };
}

/** Browser-side lookup for routes `parseEntryStoreRoute` couldn't settle. */
export async function resolveEntryStoreRouteInBrowser(
  service: EntrystoreService,
  route: Extract<ParsedRoute, { type: "entry" | "lookup" }>,
  config: Pick<RedirectConfig, "pathPrefix" | "redirectPath">,
  baseUrl: string,
  locale: string,
): Promise<BrowserResolution> {
  const langPath = includeLangInPath(locale);

  try {
    if (route.type === "entry") {
      const entry = await service.getEntry(route.cid, route.eid);
      const entryUri = entry.getResourceURI();

      // Only redirect in-store URIs; external-URI pages render directly.
      if (config.redirectPath && entryUri.startsWith(baseUrl)) {
        return {
          type: "redirect",
          url: `${langPath}${config.redirectPath}${entryUri.replace(`${baseUrl}${config.pathPrefix ?? ""}`, "")}`,
        };
      }
      return { type: "render" };
    }

    const entry = await service.getEntryByResourceURI(route.resourceUri);
    if (entry && config.redirectPath) {
      return {
        type: "redirect",
        url: `${langPath}${config.redirectPath}/${entry.getContext().getId()}_${entry.getId()}`,
      };
    }
  } catch (error) {
    console.error("Error resolving EntryStore route:", error);
  }

  return { type: "notFound" };
}
