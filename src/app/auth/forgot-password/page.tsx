// Server Component — direct form import + SEO metadata
import type { Metadata } from "next";
import ForgotPasswordForm from "@/shared/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Lupa Password",
  description: "Reset password akun BMJ Plant Store Anda.",
};

export default function ForgotPasswordPage() {
  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12 md:py-20">
      <ForgotPasswordForm />
    </div>
  );
}
