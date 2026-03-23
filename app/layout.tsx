import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title:
    "Cards Against Affordability — The Card Game for People Who Can't Afford Rent",
  description:
    "A dark comedy card game about the cost of living. Pick your cards. Get judged by AI. Share your suffering.",
  openGraph: {
    title: "Cards Against Affordability",
    description: "The card game for the economically distressed.",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Special+Elite&family=Space+Mono:ital,wght@0,400;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
