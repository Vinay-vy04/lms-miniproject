import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getAuthenticatedUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "LMS — Educational Platform",
  description:
    "Production-grade Learning Management System with role-based access control, video lectures, assignments, quizzes, and verified certification.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthenticatedUser();

  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100 font-sans antialiased selection:bg-indigo-500/25 selection:text-indigo-200">
        <Navbar user={user} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
