"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import AdminTableCard from "../../components/AdminTableCard";
import ImageGalleryModal from "../../components/ImageGalleryModal";

const POSITION_OPTIONS = [
  { value: "left",   label: "Left" },
  { value: "center", label: "Center" },
  { value: "right",  label: "Right" },
];

export default function DefaultSettingsPage() {
  const [bgUrl, setBgUrl]                       = useState("");
  const [bgUrlMobile, setBgUrlMobile]           = useState("");
  const [calendarPosition, setCalendarPosition] = useState("left");
  const [titleEl, setTitleEl]                   = useState("Χριστουγεννιάτικο Ημερολόγιο");
  const [titleEn, setTitleEn]                   = useState("Christmas Calendar");
  const [logoUrl, setLogoUrl]                   = useState("/img/logo.svg");
  const [theme, setTheme]                       = useState("default");
  const [seoTitleEl, setSeoTitleEl]             = useState("");
  const [seoDescEl, setSeoDescEl]               = useState("");
  const [seoTitleEn, setSeoTitleEn]             = useState("");
  const [seoDescEn, setSeoDescEn]               = useState("");
  const [loading, setLoading]                   = useState(true);
  const [saving, setSaving]                     = useState(false);
  const [showGallery, setShowGallery]           = useState(false);
  const [galleryTarget, setGalleryTarget]       = useState(null); // "desktop" | "mobile" | "logo"

  useEffect(() => {
    fetch("/api/calendar-settings")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        setBgUrl(d.bgImageUrl || "/img/bg-calendar.png");
        setBgUrlMobile(d.bgImageUrlMobile || "/img/bg-calendar-mobile.png");
        setCalendarPosition(d.calendarPosition || "left");
        setTitleEl(d.calendarTitle?.el || "Χριστουγεννιάτικο Ημερολόγιο");
        setTitleEn(d.calendarTitle?.en || "Christmas Calendar");
        setLogoUrl(d.logoUrl || "/img/logo.svg");
        setTheme(d.theme || "default");
        setSeoTitleEl(d.seoMeta?.el?.title || "");
        setSeoDescEl(d.seoMeta?.el?.description || "");
        setSeoTitleEn(d.seoMeta?.en?.title || "");
        setSeoDescEn(d.seoMeta?.en?.description || "");
      })
      .catch(() => toast.error("Error loading settings."))
      .finally(() => setLoading(false));
  }, []);

  function openGallery(target) {
    setGalleryTarget(target);
    setShowGallery(true);
  }

  function handleGallerySelect(url) {
    if (galleryTarget === "desktop") setBgUrl(url);
    else if (galleryTarget === "mobile") setBgUrlMobile(url);
    else if (galleryTarget === "logo") setLogoUrl(url);
    setShowGallery(false);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/calendar-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bgImageUrl: bgUrl,
          bgImageUrlMobile: bgUrlMobile,
          calendarPosition,
          calendarTitle: { el: titleEl, en: titleEn },
          logoUrl,
          theme,
          seoMeta: {
            el: { title: seoTitleEl, description: seoDescEl },
            en: { title: seoTitleEn, description: seoDescEn },
          },
        }),
      });
      if (!res.ok) throw new Error((await res.text().catch(() => "")) || `HTTP ${res.status}`);
      const d = await res.json();
      setBgUrl(d.bgImageUrl || "/img/bg-calendar.png");
      setBgUrlMobile(d.bgImageUrlMobile || "/img/bg-calendar-mobile.png");
      setCalendarPosition(d.calendarPosition || "left");
      setTitleEl(d.calendarTitle?.el || "Χριστουγεννιάτικο Ημερολόγιο");
      setTitleEn(d.calendarTitle?.en || "Christmas Calendar");
      setLogoUrl(d.logoUrl || "/img/logo.svg");
      setTheme(d.theme || "default");
      setSeoTitleEl(d.seoMeta?.el?.title || "");
      setSeoDescEl(d.seoMeta?.el?.description || "");
      setSeoTitleEn(d.seoMeta?.en?.title || "");
      setSeoDescEn(d.seoMeta?.en?.description || "");
      toast.success("Default settings saved.");
    } catch (e) {
      toast.error(`Error: ${e.message || "Saving failed."}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="mb-4">
        <h1 className="text-xl font-semibold">Default Settings</h1>
        <p className="text-sm text-neutral-500">
          Global defaults applied to all months unless overridden per month in &quot;Settings by Month&quot;.
        </p>
      </div>

      {loading ? (
        <div className="p-4 text-sm">Loading…</div>
      ) : (
        <div className="space-y-6">

          {/* ── LOGO ── */}
          <AdminTableCard title="Logo">
            <div className="p-4 space-y-4">
              <p className="text-sm text-neutral-500">
                Logo displayed in the top-left header bar.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  className="flex-1 min-w-0 border border-[#D0D0D0] rounded px-2.5 py-1.5 text-sm"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="/img/logo.svg"
                />
                <button
                  type="button"
                  onClick={() => openGallery("logo")}
                  className="shrink-0 inline-flex items-center justify-center px-4 py-2.5 rounded bg-[#1F2933] text-white text-xs hover:brightness-110 whitespace-nowrap"
                >
                  Choose from gallery
                </button>
              </div>
              {logoUrl && (
                <div className="mt-1 h-14 flex items-center bg-[#D11101] rounded-lg px-4 max-w-xs">
                  <img src={logoUrl} alt="logo preview" className="h-9 w-auto object-contain" />
                </div>
              )}
            </div>
          </AdminTableCard>

          {/* ── CALENDAR TITLE ── */}
          <AdminTableCard title="Calendar Title">
            <div className="p-4 space-y-4">
              <p className="text-sm text-neutral-500">
                Main heading shown above the calendar.
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                <label className="block">
                  <span className="mb-1 inline-block text-sm text-neutral-800">Greek title</span>
                  <input
                    className="w-full border border-[#D0D0D0] rounded px-2.5 py-2 text-sm"
                    value={titleEl}
                    onChange={(e) => setTitleEl(e.target.value)}
                    placeholder="Χριστουγεννιάτικο Ημερολόγιο"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 inline-block text-sm text-neutral-800">English title</span>
                  <input
                    className="w-full border border-[#D0D0D0] rounded px-2.5 py-2 text-sm"
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    placeholder="Christmas Calendar"
                  />
                </label>
              </div>
              {(titleEl || titleEn) && (
                <div className="pt-2 border-t border-neutral-100 space-y-2">
                  <div>
                    <p className="text-xs text-neutral-400 mb-1">Preview (EL):</p>
                    <p className="text-2xl font-extrabold tracking-tight text-neutral-800">{titleEl}</p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-400 mb-1">Preview (EN):</p>
                    <p className="text-2xl font-extrabold tracking-tight text-neutral-800">{titleEn}</p>
                  </div>
                </div>
              )}
              <div className="hidden">
                <input
                  className="w-full border border-[#D0D0D0] rounded px-2.5 py-2 text-sm"
                  value={titleEl}
                  readOnly
                />
              </div>
            </div>
          </AdminTableCard>

          {/* ── CALENDAR THEME ── */}
          <AdminTableCard title="Calendar Theme">
            <div className="p-4 space-y-4">
              <p className="text-sm text-neutral-500">
                Choose the visual style for the calendar. &quot;Football&quot; shows balls instead of cards.
              </p>
              <div className="flex gap-3 flex-wrap">
                {[
                  { value: "default", label: "Default (vertical)" },
                  { value: "default-horizontal", label: "Default (horizontal)" },
                  { value: "football", label: "⚽ Football", disabled: true },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => !opt.disabled && setTheme(opt.value)}
                    disabled={opt.disabled}
                    className={[
                      "relative px-5 py-2.5 rounded-lg border-2 text-sm font-medium transition-colors",
                      opt.disabled
                        ? "border-neutral-200 bg-neutral-50 text-neutral-400 cursor-not-allowed"
                        : theme === opt.value
                        ? "border-[#AC1C09] bg-red-50 text-[#AC1C09]"
                        : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400",
                    ].join(" ")}
                  >
                    {opt.label}
                    {opt.disabled && (
                      <span className="ml-2 text-xs font-normal text-neutral-400">Coming soon</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </AdminTableCard>

          {/* ── CALENDAR POSITION ── */}
          <AdminTableCard title="Calendar Position">
            <div className="p-4 space-y-4">
              <p className="text-sm text-neutral-500">
                Desktop alignment of the calendar content. Has no effect on mobile.
              </p>
              <div className="flex gap-3 flex-wrap">
                {POSITION_OPTIONS.map((opt) => {
                  const active = calendarPosition === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setCalendarPosition(opt.value)}
                      className={[
                        "flex flex-col items-center gap-2 px-6 py-4 rounded-lg border-2 text-sm font-medium transition-colors",
                        active
                          ? "border-[#AC1C09] bg-red-50 text-[#AC1C09]"
                          : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400",
                      ].join(" ")}
                    >
                      <span className="flex gap-0.5 items-end h-8" aria-hidden="true">
                        {opt.value === "left" && (
                          <>
                            <span className="w-8 h-full bg-current rounded-sm opacity-80" />
                            <span className="w-3 h-5 bg-current rounded-sm opacity-20" />
                            <span className="w-3 h-5 bg-current rounded-sm opacity-20" />
                          </>
                        )}
                        {opt.value === "center" && (
                          <>
                            <span className="w-3 h-5 bg-current rounded-sm opacity-20" />
                            <span className="w-8 h-full bg-current rounded-sm opacity-80" />
                            <span className="w-3 h-5 bg-current rounded-sm opacity-20" />
                          </>
                        )}
                        {opt.value === "right" && (
                          <>
                            <span className="w-3 h-5 bg-current rounded-sm opacity-20" />
                            <span className="w-3 h-5 bg-current rounded-sm opacity-20" />
                            <span className="w-8 h-full bg-current rounded-sm opacity-80" />
                          </>
                        )}
                      </span>
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </AdminTableCard>

          {/* ── BACKGROUND ── */}
          <AdminTableCard title="Background Image">
            <div className="p-4 space-y-6">
              <p className="text-sm text-neutral-500">
                Fallback background used on all months unless overridden per month.
              </p>

              <div>
                <label className="block text-sm text-neutral-800 mb-1">Desktop</label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    className="flex-1 min-w-0 border border-[#D0D0D0] rounded px-2.5 py-1.5 text-sm"
                    value={bgUrl}
                    onChange={(e) => setBgUrl(e.target.value)}
                    placeholder="/img/bg-calendar.png"
                  />
                  <button
                    type="button"
                    onClick={() => openGallery("desktop")}
                    className="shrink-0 inline-flex items-center justify-center px-4 py-2.5 rounded bg-[#1F2933] text-white text-xs hover:brightness-110 whitespace-nowrap"
                  >
                    Choose from gallery
                  </button>
                </div>
                <div className="mt-3 border border-neutral-200 rounded-lg overflow-hidden max-w-[600px] aspect-video bg-black/40">
                  {bgUrl
                    ? <img src={bgUrl} alt="desktop bg preview" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-xs text-neutral-500">No background set</div>
                  }
                </div>
              </div>

              <div>
                <label className="block text-sm text-neutral-800 mb-1">Mobile</label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    className="flex-1 min-w-0 border border-[#D0D0D0] rounded px-2.5 py-1.5 text-sm"
                    value={bgUrlMobile}
                    onChange={(e) => setBgUrlMobile(e.target.value)}
                    placeholder="/img/bg-calendar-mobile.png"
                  />
                  <button
                    type="button"
                    onClick={() => openGallery("mobile")}
                    className="shrink-0 inline-flex items-center justify-center px-4 py-2.5 rounded bg-[#1F2933] text-white text-xs hover:brightness-110 whitespace-nowrap"
                  >
                    Choose from gallery
                  </button>
                </div>
                <div className="mt-3 border border-neutral-200 rounded-lg overflow-hidden w-full max-w-[420px] aspect-9/16 bg-black/40">
                  {bgUrlMobile
                    ? <img src={bgUrlMobile} alt="mobile bg preview" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-xs text-neutral-500">No background set</div>
                  }
                </div>
              </div>
            </div>
          </AdminTableCard>

          {/* ── SEO / META ── */}
          <AdminTableCard title="SEO / Meta Tags">
            <div className="p-4 space-y-6">
              <p className="text-sm text-neutral-500">
                Meta title and description used in search engines and social previews. Set per language.
              </p>

              {/* Greek */}
              <div>
                <p className="text-sm font-medium text-neutral-800 mb-3">🇬🇷 Greek (EL) — <code className="text-xs bg-neutral-100 px-1 rounded">/</code></p>
                <div className="space-y-3">
                  <label className="block">
                    <span className="mb-1 inline-block text-sm text-neutral-600">Meta title</span>
                    <input
                      className="w-full border border-[#D0D0D0] rounded px-2.5 py-2 text-sm"
                      value={seoTitleEl}
                      onChange={(e) => setSeoTitleEl(e.target.value)}
                      placeholder="Χριστουγεννιάτικο Ημερολόγιο Προσφορών | Meridianbet Κύπρου"
                      maxLength={120}
                    />
                    <span className="mt-0.5 text-xs text-neutral-400">{seoTitleEl.length}/120 characters</span>
                  </label>
                  <label className="block">
                    <span className="mb-1 inline-block text-sm text-neutral-600">Meta description</span>
                    <textarea
                      className="w-full border border-[#D0D0D0] rounded px-2.5 py-2 text-sm resize-none"
                      rows={3}
                      value={seoDescEl}
                      onChange={(e) => setSeoDescEl(e.target.value)}
                      placeholder="Ανακάλυψε το Χριστουγεννιάτικο Ημερολόγιο..."
                      maxLength={320}
                    />
                    <span className="mt-0.5 text-xs text-neutral-400">{seoDescEl.length}/320 characters</span>
                  </label>
                </div>
              </div>

              {/* English */}
              <div className="pt-4 border-t border-neutral-100">
                <p className="text-sm font-medium text-neutral-800 mb-3">🇬🇧 English (EN) — <code className="text-xs bg-neutral-100 px-1 rounded">/en</code></p>
                <div className="space-y-3">
                  <label className="block">
                    <span className="mb-1 inline-block text-sm text-neutral-600">Meta title</span>
                    <input
                      className="w-full border border-[#D0D0D0] rounded px-2.5 py-2 text-sm"
                      value={seoTitleEn}
                      onChange={(e) => setSeoTitleEn(e.target.value)}
                      placeholder="Christmas Promotion Calendar | Meridianbet Cyprus"
                      maxLength={120}
                    />
                    <span className="mt-0.5 text-xs text-neutral-400">{seoTitleEn.length}/120 characters</span>
                  </label>
                  <label className="block">
                    <span className="mb-1 inline-block text-sm text-neutral-600">Meta description</span>
                    <textarea
                      className="w-full border border-[#D0D0D0] rounded px-2.5 py-2 text-sm resize-none"
                      rows={3}
                      value={seoDescEn}
                      onChange={(e) => setSeoDescEn(e.target.value)}
                      placeholder="Discover the Christmas Promo Calendar at Meridianbet Cyprus..."
                      maxLength={320}
                    />
                    <span className="mt-0.5 text-xs text-neutral-400">{seoDescEn.length}/320 characters</span>
                  </label>
                </div>
              </div>
            </div>
          </AdminTableCard>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-[18px] py-[7px] rounded bg-[#17BB00] text-white text-xs font-condensed hover:brightness-110 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      )}

      {showGallery && (
        <ImageGalleryModal
          onSelect={handleGallerySelect}
          onClose={() => setShowGallery(false)}
        />
      )}
    </>
  );
}
