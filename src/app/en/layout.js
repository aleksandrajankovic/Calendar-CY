// src/app/en/layout.js
// Engleska verzija: koren (<html lang="el">) je zajednički, pa se jezik dokumenta ovde prebacuje na "en"
// pre crtanja — čitači ekrana i prevodilac pregledača tako znaju da je stranica na engleskom.
export default function EnLayout({ children }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.lang="en"' }} />
      {children}
    </>
  );
}
