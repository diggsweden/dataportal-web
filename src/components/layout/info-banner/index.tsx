"use client";

import { useTranslations } from "next-intl";
import type { FC } from "react";

import DigitaliseringsmyndighetenLogo from "@/assets/logos/digitaliseringsmyndigheten.svg";
import { Container } from "@/components/layout/container";

export const InfoBanner: FC = () => {
  const t = useTranslations();
  const text = t("common.info-banner.text");

  if (!text) return null;

  return (
    <section
      className="bg-brown-100 py-lg md:py-xl"
      aria-label={t("common.info-banner.logo-label")}
    >
      <Container className="flex flex-col gap-md md:flex-row md:items-center md:gap-xl">
        <DigitaliseringsmyndighetenLogo
          className="h-auto w-[7.5rem] shrink-0 md:w-[9.75rem]"
          role="img"
          aria-label={t("common.info-banner.logo-label")}
        />
        <p className="text-sm md:text-md">{text}</p>
      </Container>
    </section>
  );
};

export default InfoBanner;
