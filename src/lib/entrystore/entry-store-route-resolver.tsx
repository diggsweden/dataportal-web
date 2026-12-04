"use client";

import { notFound, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useEffect, useState } from "react";

import type { EnvSettings } from "@/env";
import { useResourceLabel } from "@/i18n/use-resource-label";
import { EntrystoreService } from "@/lib/entrystore/entrystore.service";
import type { PageType } from "@/lib/entrystore/entrystore-core";
import { EntrystoreProvider } from "@/lib/entrystore/provider";
import {
  type ParsedRoute,
  resolveEntryStoreRouteInBrowser,
} from "@/lib/entrystore/resolve-entry-store-route";
import type { RedirectConfig } from "@/types/global";

interface EntryStoreRouteResolverProps {
  env: EnvSettings;
  route: Extract<ParsedRoute, { type: "entry" | "lookup" }>;
  config: Pick<RedirectConfig, "pathPrefix" | "redirectPath">;
  baseUrl: string;
  pageType: PageType;
  /** Appended to redirects, e.g. `/ap`. */
  pathSuffix?: string;
  children: ReactNode;
}

/**
 * Resolves `cid_eid` / URI routes in the browser (redirect to the canonical
 * URL, or render), as the Pages Router did. Renders nothing until resolved.
 */
export function EntryStoreRouteResolver({
  env,
  route,
  config,
  baseUrl,
  pageType,
  pathSuffix,
  children,
}: EntryStoreRouteResolverProps) {
  const router = useRouter();
  const lang = useLocale();
  const t = useTranslations();
  const resourceLabel = useResourceLabel();
  const [status, setStatus] = useState<"pending" | "render" | "notFound">(
    "pending",
  );

  const routeKey =
    route.type === "entry" ? `${route.cid}_${route.eid}` : route.resourceUri;

  useEffect(() => {
    let cancelled = false;
    setStatus("pending");

    const service = EntrystoreService.getInstance({
      env,
      lang,
      t,
      resourceLabel,
    });

    resolveEntryStoreRouteInBrowser(service, route, config, baseUrl, lang).then(
      (result) => {
        if (cancelled) return;
        if (result.type === "redirect") {
          router.replace(`${result.url}${pathSuffix ?? ""}`);
        } else {
          setStatus(result.type);
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [routeKey, lang]);

  if (status === "notFound") notFound();
  if (status === "pending" || route.type !== "entry") return null;

  return (
    <EntrystoreProvider
      env={env}
      pageType={pageType}
      cid={route.cid}
      eid={route.eid}
    >
      {children}
    </EntrystoreProvider>
  );
}
