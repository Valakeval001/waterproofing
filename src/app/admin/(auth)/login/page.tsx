import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/Logo";
import { getCurrentAdmin } from "@/lib/auth/session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getCurrentAdmin()) redirect("/admin");
  const { next } = await searchParams;
  return (
    <main className="bg-blueprint flex min-h-svh items-center justify-center bg-navy-950 px-4 py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo tone="light" />
        </div>
        <div className="rounded-sm bg-white p-8 shadow-lift sm:p-10">
          <h1 className="text-2xl font-extrabold">Admin sign in</h1>
          <p className="mb-8 mt-2 text-sm">Manage enquiries, services, projects and website content.</p>
          <LoginForm next={next} />
        </div>
      </div>
    </main>
  );
}
