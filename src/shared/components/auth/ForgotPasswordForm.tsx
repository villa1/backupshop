"use client";

import Link from "next/link";
import { requestPasswordReset } from "@/shared/lib/actions/password-reset-actions";
import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/shared/ui/card";
import { Leaf, Mail, AlertCircle, ArrowLeft, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

const emailSchema = z.object({
  email: z.string().email("Email tidak valid"),
});

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const result = emailSchema.safeParse({ email });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    setIsLoading(true);
    const response = await requestPasswordReset(email);
    setIsLoading(false);
    if (!response.success && response.error) {
      setError(response.error);
      return;
    }
    setIsSuccess(true);
    toast.success("Jika email terdaftar, link reset password telah dikirim");
  };

  if (isSuccess) {
    return (
      <div className="from-primary/5 via-background to-accent/10 flex min-h-screen items-center justify-center bg-gradient-to-br p-4">
        <Card className="border-border/50 w-full max-w-md shadow-xl">
          <CardHeader className="space-y-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle className="h-8 w-8 text-emerald-600" />
            </div>
            <CardTitle className="text-foreground font-serif text-2xl">Email Terkirim!</CardTitle>
            <CardDescription className="text-muted-foreground">
              Kami telah mengirim link reset password ke <strong>{email}</strong>. Silakan cek inbox
              email Anda.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground text-center text-sm">
              Tidak menerima email? Cek folder spam atau tunggu beberapa menit.
            </p>
            <Button variant="outline" className="w-full" onClick={() => setIsSuccess(false)}>
              Kirim Ulang Email
            </Button>
          </CardContent>
          <CardFooter className="flex justify-center">
            <Link href="/auth/login" className="text-primary flex items-center gap-2 hover:underline">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Login
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="from-primary/5 via-background to-accent/10 flex min-h-screen items-center justify-center bg-gradient-to-br p-4">
      <Card className="border-border/50 w-full max-w-md shadow-xl">
        <CardHeader className="space-y-4 text-center">
          <div className="bg-primary/10 mx-auto flex h-16 w-16 items-center justify-center rounded-full">
            <Leaf className="text-primary h-8 w-8" />
          </div>
          <CardTitle className="text-foreground font-serif text-2xl">
            <h1>Lupa Password?</h1>
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Masukkan email Anda dan kami akan mengirimkan link untuk reset password
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground">
                Email
              </Label>
              <div className="relative">
                <Mail className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`pl-10 ${error ? "border-destructive" : ""}`}
                  disabled={isLoading}
                />
              </div>
              {error && (
                <p className="text-destructive flex items-center gap-1 text-sm">
                  <AlertCircle className="h-3 w-3" />
                  {error}
                </p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Mengirim..." : "Kirim Link Reset"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Link href="/auth/login" className="text-primary flex items-center gap-2 hover:underline">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Login
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
