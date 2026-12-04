import { renderEntryStoreResourcePage } from "@/app/[locale]/(entryscape)/_server/render-resource-page";

interface PageProps {
  params: Promise<{ locale: string; specification: string[] }>;
}

export default async function ExternalSpecificationCatchAll({
  params,
}: PageProps) {
  const { locale, specification } = await params;

  return renderEntryStoreResourcePage({
    locale,
    pageType: "specification",
    param: specification,
    body: null,
  });
}
