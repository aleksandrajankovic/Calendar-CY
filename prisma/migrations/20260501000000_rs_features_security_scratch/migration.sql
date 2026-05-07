-- Add RS calendar feature flags/settings to the CY schema.
ALTER TABLE "CalendarSettings" ADD COLUMN "bgImageUrlMobile" TEXT;
ALTER TABLE "CalendarSettings" ADD COLUMN "monthBackgrounds" JSONB;
ALTER TABLE "CalendarSettings" ADD COLUMN "calendarPosition" TEXT;
ALTER TABLE "CalendarSettings" ADD COLUMN "calendarTitle" JSONB;
ALTER TABLE "CalendarSettings" ADD COLUMN "logoUrl" TEXT;
ALTER TABLE "CalendarSettings" ADD COLUMN "theme" TEXT;

ALTER TABLE "SpecialPromotion" ADD COLUMN "scratch" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "WeeklyPlan" ADD COLUMN "scratch" BOOLEAN NOT NULL DEFAULT false;
