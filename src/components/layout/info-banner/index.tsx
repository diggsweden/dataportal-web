"use client";

import { useLocale, useTranslations } from "next-intl";
import type { FC } from "react";

import DigitaliseringsmyndighetenLogo from "@/assets/logos/digitaliseringsmyndigheten.svg";
import DigitaliseringsmyndighetenLogoEn from "@/assets/logos/digitaliseringsmyndigheten-en.svg";

const TITLE_ID = "dmy-branding-banner-title";

/**
 * Shared Digitaliseringsmyndigheten branding banner. Colours, sizes and
 * font deliberately follow the common banner used on pts.se rather than
 * the dataportal design tokens, so the banner looks the same on both sites.
 * The font is set on every descendant (`[&_*]`) because base.css applies
 * Ubuntu with a universal selector, which beats inheritance; and the
 * tailwind theme has no `bold` weight, hence `font-[700]`.
 */
export const InfoBanner: FC = () => {
  const t = useTranslations();
  const locale = useLocale();
  const title = t("common.info-banner.title");
  const paragraphs = t("common.info-banner.text")
    .split("\n")
    .filter((paragraph) => paragraph.trim());

  if (paragraphs.length === 0) return null;

  const isEnglish = locale === "en";
  const Logo = isEnglish
    ? DigitaliseringsmyndighetenLogoEn
    : DigitaliseringsmyndighetenLogo;

  return (
    <section
      id="dmy-branding-banner"
      aria-labelledby={TITLE_ID}
      className="bg-[#051b56] p-[1.5rem] font-[Arial,Helvetica,sans-serif] text-white [&_*]:font-[Arial,Helvetica,sans-serif] min-[891px]:px-[4.375rem]"
    >
      <div className="flex flex-col gap-[1.5rem] min-[891px]:flex-row min-[891px]:justify-center min-[891px]:gap-[4rem]">
        <div className="w-[9.8125rem] shrink-0">
          <a
            href="https://digitaliseringsmyndigheten.se/"
            target="_blank"
            rel="noopener"
            className="inline-block focus-visible:!outline-white"
          >
            <Logo
              role="img"
              aria-label={t("common.info-banner.link-label")}
              className={
                isEnglish
                  ? "h-[3.5625rem] w-[7.4375rem]"
                  : "h-[3.5625rem] w-[9.75rem]"
              }
            />
          </a>
        </div>

        <div className="max-w-[37.5rem] text-[1rem] font-normal leading-[1.25rem] min-[891px]:w-full">
          <h2
            id={TITLE_ID}
            className="mb-[0.5rem] mt-0 text-[1rem] font-[700] leading-[1.25rem] text-white"
          >
            {title}
          </h2>
          {paragraphs.map((paragraph) => (
            <p key={paragraph} className="m-0">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
};

export default InfoBanner;
