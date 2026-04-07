"use client";

import { useState } from "react";
import { changePassword } from "@/shared/lib/actions/profile-actions";
import { toast } from "sonner";

export default function PasswordChangeForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("Password baru minimal 6 karakter");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Password baru tidak cocok");
      return;
    }

    setIsSubmitting(true);
    const result = await changePassword({ currentPassword, newPassword });
    setIsSubmitting(false);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Password berhasil diubah");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-base font-semibold">Ubah Password</h3>
      <div className="space-y-1">
        <label className="text-muted-foreground text-sm">Password Saat Ini</label>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
          className="focus:ring-primary focus:border-primary w-full rounded-lg border px-3 py-2 text-sm focus:ring-2"
        />
      </div>
      <div className="space-y-1">
        <label className="text-muted-foreground text-sm">Password Baru</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
          minLength={6}
          className="focus:ring-primary focus:border-primary w-full rounded-lg border px-3 py-2 text-sm focus:ring-2"
        />
      </div>
      <div className="space-y-1">
        <label className="text-muted-foreground text-sm">Konfirmasi Password Baru</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          minLength={6}
          className="focus:ring-primary focus:border-primary w-full rounded-lg border px-3 py-2 text-sm focus:ring-2"
        />
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50"
      >
        {isSubmitting ? "Menyimpan..." : "Ubah Password"}
      </button>
    </form>
  );
}
