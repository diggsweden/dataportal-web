import { notFound } from "next/navigation";

import { renderEntryStoreResourcePage } from "@/app/[locale]/(entryscape)/_server/render-resource-page";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ resource?: string }>;
}

export default async function ExternalSpecification({
  params,
  searchParams,
}: PageProps) {
  const { locale } = await params;
  const { resource } = await searchParams;
  if (!resource) notFound();

  return renderEntryStoreResourcePage({
    locale,
    pageType: "specification",
    resourceUri: resource,
    body: null,
  });
}
