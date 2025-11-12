import type { Metadata } from "next";
import { Inter, Comfortaa } from "next/font/google";
import "./globals.css";
import { UserProvider } from "./contexts/UserContext";
import { StoryProvider } from "./contexts/StoryContext";

// Main font for body text
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Whimsical font for story titles and headings
const comfortaa = Comfortaa({
  variable: "--font-comfortaa",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bedtime Beacon - Magical bedtime stories that grow with your child",
  description: "AI-powered bedtime story generator for kids. Create personalized, magical stories tailored to your child's age, interests, and life themes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${comfortaa.variable} antialiased`}
      >
        <UserProvider>
          <StoryProvider>
            {children}
          </StoryProvider>
        </UserProvider>
      </body>
    </html>
  );
}
