import { renderEntryStoreResourcePage } from "@/app/[locale]/(entryscape)/_server/render-resource-page";

interface PageProps {
  params: Promise<{ locale: string; terminology: string[] }>;
}

export default async function ExternalTerminologyCatchAll({
  params,
}: PageProps) {
  const { locale, terminology } = await params;

  return renderEntryStoreResourcePage({
    locale,
    pageType: "terminology",
    param: terminology,
    body: null,
  });
}
