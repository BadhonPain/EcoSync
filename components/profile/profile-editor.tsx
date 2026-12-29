"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { authClient } from "@/app/lib/auth-client";

type ProfileUser = { name: string; email: string; phoneNumber?: string | null; image?: string | null; role: string };

export function ProfileEditor({ initialUser }: { initialUser: ProfileUser }) {
  const [name, setName] = useState(initialUser.name || "");
  const [phoneNumber, setPhoneNumber] = useState(initialUser.phoneNumber || "");
  const [image, setImage] = useState(initialUser.image || "");
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const saveProfile = async () => {
    setSaving(true);
    try {
      await apiFetch("/api/me", { method: "PATCH", body: JSON.stringify({ name, phoneNumber, image: image || null }) });
      toast.success("Profile updated.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not update profile."));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    if (!currentPassword || !newPassword) { toast.error("Enter your current and new password."); return; }
    setChangingPassword(true);
    try {
      const { error } = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true });
      if (error) throw new Error(error.message || "Could not change password.");
      setCurrentPassword(""); setNewPassword("");
      toast.success("Password changed.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change password.");
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-xs sm:p-8">
        <h2 className="font-heading text-xl font-bold">Edit profile</h2>
        <p className="mt-1 text-sm text-muted-foreground">Update your name, phone number, and profile photo URL.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="text-xs font-medium text-muted-foreground">Full name</label>
            <Input id="profile-name" value={name} onChange={(e)=>setName(e.target.value)} className="h-10 bg-background/80 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="profile-phone" className="text-xs font-medium text-muted-foreground">Phone number</label>
            <Input id="profile-phone" value={phoneNumber} onChange={(e)=>setPhoneNumber(e.target.value)} className="h-10 bg-background/80 text-sm" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="profile-image" className="text-xs font-medium text-muted-foreground">Profile photo URL (optional)</label>
            <Input id="profile-image" value={image} onChange={(e)=>setImage(e.target.value)} placeholder="https://..." className="h-10 bg-background/80 text-sm" />
          </div>
        </div>
        <div className="mt-5">
          <Button type="button" onClick={() => void saveProfile()} disabled={saving} className="h-10 px-4 text-sm">
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}Save profile
          </Button>
        </div>
      </div>

      <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-xs sm:p-8">
        <h2 className="font-heading text-xl font-bold">Change password</h2>
        <p className="mt-1 text-sm text-muted-foreground">Use your current password to set a new one.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="current-password" className="text-xs font-medium text-muted-foreground">Current password</label>
            <Input id="current-password" type="password" value={currentPassword} onChange={(e)=>setCurrentPassword(e.target.value)} className="h-10 bg-background/80 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="new-password" className="text-xs font-medium text-muted-foreground">New password</label>
            <Input id="new-password" type="password" value={newPassword} onChange={(e)=>setNewPassword(e.target.value)} className="h-10 bg-background/80 text-sm" />
          </div>
        </div>
        <div className="mt-5">
          <Button type="button" variant="outline" onClick={() => void changePassword()} disabled={changingPassword} className="h-10 px-4 text-sm">
            {changingPassword ? <Loader2 className="size-4 animate-spin" /> : null}Change password
          </Button>
        </div>
      </div>
    </div>
  );
}
