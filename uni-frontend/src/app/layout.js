import { Inter, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "UniRankers — India's First Student Ranking & Networking Platform",
  description:
    "Compete on student leaderboards, connect with university toppers, find project teammates, access peer mentorship, and accelerate your academic growth.",
  keywords: [
    "Student Rankings",
    "University Leaderboard",
    "Peer Mentorship",
    "Teammate Finder",
    "LPU",
    "Lovely Professional University",
    "Student Network",
    "Coding Profile Sync",
    "UniRankers"
  ],
  authors: [{ name: "UniRankers Team" }],
  openGraph: {
    title: "UniRankers — Student Leaderboard & Networking Hub",
    description: "Track your campus rank, find hackathon teammates, and get mentorship from top ranking seniors.",
    url: "https://unirankers.com",
    siteName: "UniRankers",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "UniRankers — Student Leaderboard & Networking Hub",
    description: "Track your campus rank, find hackathon teammates, and get mentorship from top ranking seniors.",
  },
  verification: {
    google: "googledff2b4aaa2f36bf3",
  },
  robots: {
    index: true,
    follow: true,
  }
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
