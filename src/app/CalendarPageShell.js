// src/app/CalendarPageShell.js
import CalendarGrid from "@/components/CalendarGrid";
import CalendarEnhancer from "@/components/CalendarEnhancer";
import MonthPagination from "@/components/MonthPagination";
import prisma from "@/lib/db";
import { cookies } from "next/headers";
import { unstable_cache } from "next/cache";
import { redirect } from "next/navigation";
import LangSwitcher from "@/components/LangSwitcher";
import SnowOverlay from "@/components/SnowOverlay";
import AdminLogoutButton from "@/components/AdminLogoutButton";
import FitToVisible from "@/components/FitToVisible";
import { fwc2026UltraCondensed } from "@/app/fonts";

const DEFAULT_TITLES = {
  el: "Χριστουγεννιάτικο Ημερολόγιο",
  en: "Christmas Calendar",
};

function getParam(sp, key) {
  if (!sp) return undefined;
  const v = sp[key];
  return Array.isArray(v) ? v[0] : v;
}

function getTextFromTranslations(row, lang) {
  const translations = row.translations || {};
  const t =
    translations[lang] ||
    (Object.keys(translations).length
      ? translations[Object.keys(translations)[0]]
      : null);

  return {
    title: t?.title ?? row.title ?? "",
    button: t?.button ?? row.button ?? "",
    link: t?.link ?? row.link ?? "#",
    richHtml: t?.richHtml ?? row.richHtml ?? null,
  };
}

function normWeeklyRows(rows = [], lang) {
  const out = Array(7).fill(null);
  for (const r of rows) {
    if (typeof r.weekday === "number" && r.weekday >= 0 && r.weekday <= 6) {
      const t = getTextFromTranslations(r, lang);
      out[r.weekday] = {
        title: t.title,
        icon: r.icon || "",
        richHtml: t.richHtml,
        link: t.link,
        button: t.button,
        active: !!r.active,
        buttonColor: r.buttonColor || "green",
        category: r.category || "ALL",
        scratch: !!r.scratch,
      };
    }
  }
  return out;
}

function normalizeSpecials(rows = [], lang) {
  return rows.map((r) => {
    const t = getTextFromTranslations(r, lang);
    return {
      year: r.year,
      month: r.month,
      day: r.day,
      title: t.title,
      icon: r.icon || "",
      richHtml: t.richHtml,
      link: t.link,
      button: t.button,
      active: !!r.active,
      buttonColor: r.buttonColor || "green",
      category: r.category || "ALL",
      scratch: !!r.scratch,
    };
  });
}

const getPromoData = unstable_cache(
  async (year, month) => {
    const [weeklyPlanRows, specialRows] = await Promise.all([
      prisma.weeklyPlan.findMany({ where: { year, month }, orderBy: { weekday: "asc" } }),
      prisma.specialPromotion.findMany({ where: { year, month }, orderBy: [{ day: "asc" }] }),
    ]);
    return { weeklyPlanRows, specialRows };
  },
  ["cy-promo-data"],
  { revalidate: 300, tags: ["calendar"] }
);

async function findNearestMonthWithPromos(currentY, currentM, direction, inactiveSet = new Set()) {
  const isNext = direction === "next";
  const dirFilter = isNext
    ? { OR: [{ year: { gt: currentY } }, { year: currentY, month: { gt: currentM } }] }
    : { OR: [{ year: { lt: currentY } }, { year: currentY, month: { lt: currentM } }] };
  const dirOrder = isNext
    ? [{ year: "asc" }, { month: "asc" }]
    : [{ year: "desc" }, { month: "desc" }];

  const [special, plan] = await Promise.all([
    prisma.specialPromotion.findFirst({ where: { active: true, ...dirFilter }, orderBy: dirOrder }),
    prisma.weeklyPlan.findFirst({ where: { active: true, ...dirFilter }, orderBy: dirOrder }),
  ]);

  if (!special && !plan) return null;

  let candidate;
  if (!special) candidate = { y: plan.year, m: plan.month };
  else if (!plan) candidate = { y: special.year, m: special.month };
  else {
    const sOrd = special.year * 12 + special.month;
    const pOrd = plan.year * 12 + plan.month;
    const closer = isNext ? (sOrd <= pOrd ? special : plan) : (sOrd >= pOrd ? special : plan);
    candidate = { y: closer.year, m: closer.month };
  }

  if (inactiveSet.has(`${candidate.y}-${candidate.m}`)) {
    return findNearestMonthWithPromos(candidate.y, candidate.m, direction, inactiveSet);
  }

  return candidate;
}

function pathForLang(lang) {
  return lang === "en" ? "/en" : "/";
}

export default async function CalendarPageShell({ searchParams, defaultLang }) {
  const sp = await searchParams;

  const cookieStore = await cookies();
  const adminCookie = cookieStore.get("admin_auth");
  const isAdmin = !!adminCookie?.value;

  const now = new Date();
  const yRaw = getParam(sp, "y");
  const mRaw = getParam(sp, "m");
  const lang = defaultLang;

  const reqYear = Number.parseInt(yRaw ?? "", 10);
  const reqMonth = Number.parseInt(mRaw ?? "", 10);
  const MIN_YEAR = 2024;
  const MAX_YEAR = now.getFullYear() + 2;

  const year =
    Number.isInteger(reqYear) && reqYear >= MIN_YEAR && reqYear <= MAX_YEAR
      ? reqYear
      : now.getFullYear();
  const month =
    Number.isInteger(reqMonth) && reqMonth >= 0 && reqMonth <= 11
      ? reqMonth
      : now.getMonth();

  const calendarSettings = await prisma.calendarSettings.findFirst();
  const monthBgs = calendarSettings?.monthBackgrounds || {};
  const inactiveSet = new Set(
    Object.entries(monthBgs)
      .filter(([, v]) => v?.inactive)
      .map(([k]) => k)
  );

  if (monthBgs[`${year}-${month}`]?.inactive && !isAdmin) {
    const nearest =
      await findNearestMonthWithPromos(year, month, "next", inactiveSet) ||
      await findNearestMonthWithPromos(year, month, "prev", inactiveSet);
    if (nearest) redirect(`${pathForLang(lang)}?y=${nearest.y}&m=${nearest.m}`);
  }

  const { weeklyPlanRows, specialRows } =
    isAdmin
      ? await (async () => {
          const [weeklyPlanRows, specialRows] = await Promise.all([
            prisma.weeklyPlan.findMany({ where: { year, month }, orderBy: { weekday: "asc" } }),
            prisma.specialPromotion.findMany({ where: { year, month }, orderBy: [{ day: "asc" }] }),
          ]);
          return { weeklyPlanRows, specialRows };
        })()
      : await getPromoData(year, month);

  const planned = normWeeklyRows(weeklyPlanRows, lang);
  const weekly = Array.from(
    { length: 7 },
    (_, i) =>
      planned[i] ?? {
        title: "",
        icon: "",
        richHtml: null,
        link: "#",
        button: "",
        active: false,
        buttonColor: "green",
        category: "ALL",
        scratch: false,
      }
  );
  const specials = normalizeSpecials(specialRows, lang);

  const monthBg = monthBgs[`${year}-${month}`] || {};
  const bgImageUrl = monthBg.desktop || calendarSettings?.bgImageUrl || "/img/bg-calendar.png";
  const bgImageUrlMobile = monthBg.mobile || calendarSettings?.bgImageUrlMobile || bgImageUrl;
  const logoUrl = calendarSettings?.logoUrl || "/img/logo.svg";
  // BO → Settings by Month → "Hide Meridianbet logo"
  const showLogo = !monthBg.hideLogo;
  const pos = monthBg.position || calendarSettings?.calendarPosition || "left";
  const theme = monthBg.theme || calendarSettings?.theme || "default";
  const isMonthInactive = !!monthBg.inactive;

  const mainJustify =
    pos === "center" ? "md:justify-center" :
    pos === "right"  ? "md:justify-end" :
                       "md:justify-start";
  const innerMargin =
    pos === "center" ? "mx-auto" :
    pos === "right"  ? "mx-auto md:mx-0 md:ml-auto" :
                       "mx-auto md:mx-0 md:mr-auto";
  const headingAlign =
    pos === "center" ? "md:text-center" :
    pos === "right"  ? "md:text-right" :
                       "md:text-left";

  const globalTitles = calendarSettings?.calendarTitle || {};
  const calendarTitle =
    (lang === "en" ? monthBg.titleEn : (monthBg.titleEl || monthBg.titleSr)) ||
    globalTitles[lang] ||
    DEFAULT_TITLES[lang] ||
    DEFAULT_TITLES.el;

  const [prevMonth, nextMonth] = await Promise.all([
    findNearestMonthWithPromos(year, month, "prev", inactiveSet),
    findNearestMonthWithPromos(year, month, "next", inactiveSet),
  ]);
  const basePath = pathForLang(lang);
  const isFootball = theme === "football";

  return (
    <>
      <div className="min-h-[100dvh] flex flex-col overflow-hidden">
        <header className="absolute inset-x-0 top-0 z-20 flex items-center px-4 py-6 md:px-16 md:py-7">
          <div className="flex-1" />
          {showLogo && (
            <a
              href="https://meridianbet.com.cy"
              target="_blank"
              rel="noreferrer"
              aria-label="Meridianbet main site"
            >
              <img src={logoUrl} alt="Meridianbet" className="h-8 md:h-10 w-auto" />
            </a>
          )}
          <div className="flex-1 flex items-center justify-end gap-3">
            <LangSwitcher year={year} month={month} lang={lang} allowedLangs={["el", "en"]} />
          </div>
        </header>

        <main
          className={`relative z-0 w-full flex-1 bg-no-repeat bg-cover bg-center calendar-bg overflow-hidden md:overflow-auto flex justify-center ${mainJustify}`}
          style={{ backgroundImage: `url("${bgImageUrl}")` }}
        >
          <div
            className="absolute inset-0 bg-no-repeat bg-cover bg-center md:hidden"
            style={{ backgroundImage: `url("${bgImageUrlMobile}")` }}
            aria-hidden="true"
          />
          {!isFootball && <SnowOverlay />}

          {/* kad je kalendar levo/desno, na desktopu zauzima ~60% širine — druga strana vizuala (maskota) ostaje slobodna */}
          <FitToVisible
            className={`relative z-10 w-full ${
              isFootball
                ? "max-w-[1200px] px-3 sm:px-5 md:px-8 lg:px-10 pt-20 md:pt-24 pb-4 md:pb-8"
                : "max-w-6xl px-4 sm:px-6 md:px-10 lg:px-16 pt-20 md:pt-24 pb-4 md:pb-10"
            } ${pos === "center" ? "" : "md:max-w-[min(1200px,62vw)]"} ${innerMargin}`}
          >
            <h1
              className={`${headingAlign} text-center font-extrabold text-white ${
                isFootball
                  ? `${fwc2026UltraCondensed.className} text-5xl md:text-7xl leading-none`
                  : "text-3xl md:text-5xl tracking-tight"
              }`}
            >
              {calendarTitle}
            </h1>

            {isAdmin && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded bg-amber-500/20 text-amber-200 px-3 py-1 text-sm">
                  <span>Admin preview</span>
                  <a
                    href="/admin"
                    className="underline hover:text-white transition-colors"
                    title="Go to dashboard"
                  >
                    Dashboard
                  </a>
                  <AdminLogoutButton />
                </div>
                {isMonthInactive && (
                  <div className="inline-flex items-center gap-1.5 rounded bg-red-700/40 text-red-200 border border-red-500/40 px-3 py-1 text-sm">
                    <span>⚠ Month deactivated — not visible to users</span>
                    <a
                      href="/admin/calendar-style/monthly"
                      className="underline hover:text-white transition-colors"
                    >
                      Edit
                    </a>
                  </div>
                )}
              </div>
            )}

            {!isFootball && (
              <div className="mt-6 flex items-center justify-center md:hidden">
                <MonthPagination
                  year={year}
                  month={month}
                  prevMonth={prevMonth}
                  nextMonth={nextMonth}
                  lang={lang}
                  basePath={basePath}
                  className="text-sm"
                />
              </div>
            )}

            <div className={isFootball ? "mt-2 md:mt-4" : "mt-6"}>
              <CalendarGrid
                year={year}
                month={month}
                weekly={weekly}
                specials={specials}
                adminPreview={isAdmin}
                lang={lang}
                theme={theme}
                prevMonth={prevMonth}
                nextMonth={nextMonth}
                basePath={basePath}
              />
            </div>

            <CalendarEnhancer adminPreview={isAdmin} lang={lang} />

            <div className="mt-6 md:flex items-center justify-center hidden">
              <MonthPagination
                year={year}
                month={month}
                prevMonth={prevMonth}
                nextMonth={nextMonth}
                lang={lang}
                basePath={basePath}
                className="text-sm md:text-base"
              />
            </div>
          </FitToVisible>
        </main>
      </div>
    </>
  );
}
