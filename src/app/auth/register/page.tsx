// Server Component — redirect if already logged in + SEO metadata
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { nextAuthOptions } from "@/shared/lib/auth/next-auth-options";
import { RegisterForm } from "@/shared/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Daftar Akun Baru",
  description: "Buat akun BMJ Plant Store untuk mulai berbelanja tanaman hias premium.",
};

export default async function RegisterPage() {
  // Per Next.js best practice: redirect authenticated users away from register
  // All roles → /dashboard (parallel routes handle role-based content)
  const session = await getServerSession(nextAuthOptions);
  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12 md:py-20">
      <RegisterForm />
    </div>
  );
}
