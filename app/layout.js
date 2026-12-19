import "./globals.css";

export const metadata = {
  title: "Opportunity Navigator",
  description:
    "Find scholarships and internships for students across Pakistan.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
