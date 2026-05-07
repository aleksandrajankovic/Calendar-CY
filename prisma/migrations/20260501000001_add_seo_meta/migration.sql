-- Add seoMeta JSONB column to CalendarSettings for editable meta title/description per language
ALTER TABLE "CalendarSettings" ADD COLUMN "seoMeta" JSONB;
