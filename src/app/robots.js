// src/app/robots.js
// Crawl je dozvoljen (Google mora da vidi noindex u stranici); admin, login i API su isključeni.
export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/login", "/api/"] }],
  };
}
