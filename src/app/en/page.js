// src/app/en/page.js
export const dynamic = "force-dynamic";

import CalendarPageShell from "../CalendarPageShell";
import prisma from "@/lib/db";

const BASE_URL = "https://calendar.meridianbet.com.cy";
const OG_IMAGE = "https://cloud.merbet.com/Preview-image/calendar-universal.png";

const FALLBACK_META = {
  title: "Christmas Promotion Calendar | Meridianbet Cyprus",
  description:
    "Discover the Christmas Promo Calendar at Meridianbet Cyprus with daily surprises, bonuses, and exclusive holiday offers.",
};

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const row = await prisma.calendarSettings.findFirst();
  const y = parseInt(sp?.y ?? "", 10);
  const m = parseInt(sp?.m ?? "", 10);
  const monthKey = Number.isInteger(y) && Number.isInteger(m) ? `${y}-${m}` : null;
  const monthOverride = monthKey ? (row?.monthBackgrounds?.[monthKey] || {}) : {};
  const globalSeo = row?.seoMeta?.en || {};
  const title = monthOverride.seoTitleEn || globalSeo.title || FALLBACK_META.title;
  const description = monthOverride.seoDescEn || globalSeo.description || FALLBACK_META.description;

  return {
    metadataBase: new URL(BASE_URL),
    title,
    description,
    alternates: { canonical: "/en" },
    openGraph: {
      title,
      description,
      url: "/en",
      siteName: "Meridianbet",
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Promotion Calendar" }],
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE],
    },
    robots: { index: false, follow: true, googleBot: { index: false, follow: true, indexifembedded: true } },
  };
}

export default function Page(props) {
  return <CalendarPageShell {...props} defaultLang="en" />;
}
