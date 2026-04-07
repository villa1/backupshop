// Server Component — validates token existence, passes to client form
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ResetPasswordForm from "@/shared/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Buat password baru untuk akun BMJ Plant Store Anda.",
};

type Props = {
  searchParams: Promise<{ token?: string }>;
};

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token } = await searchParams;

  // No token = redirect to forgot-password
  if (!token) {
    redirect("/auth/forgot-password");
  }

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12 md:py-20">
      <ResetPasswordForm token={token} />
    </div>
  );
}
