// Minimal root layout. A root layout is required by the App Router, but it does
// NOT wrap the static SPA (which is served from public/ at "/" via a rewrite).
// It only renders children for API routes and any future Next.js pages.
export const metadata = {
  title: "JiaYou — Chinese Practice",
  description: "Mandarin learning app (HSK 1–2): lessons, dialogues, reviews, AI tutor.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
