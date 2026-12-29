"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AuthField } from "@/components/auth/form-field";
import { authClient } from "@/app/lib/auth-client";

const schema = z.object({
  password: z.string().min(6, "Password must be at least 6 characters").max(72, "Password is too long"),
  confirmPassword: z.string().min(1, "Confirm your password"),
}).refine((v) => v.password === v.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"] });

type Values = z.infer<typeof schema>;

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const urlError = searchParams.get("error");
  const [error, setError] = useState<string | null>(urlError ? "This reset link is invalid or expired." : null);
  const [done, setDone] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { password: "", confirmPassword: "" } });

  const onSubmit = async (values: Values) => {
    setError(null);
    if (!token) { setError("Missing reset token. Please use the link from your email."); return; }
    const { error } = await authClient.resetPassword({ newPassword: values.password, token });
    if (error) { setError(error.message || "Could not reset password."); return; }
    setDone(true);
  };

  return (
    <Card className="border-border/70 shadow-lg shadow-emerald-950/5">
      <CardHeader>
        <CardTitle className="font-heading text-2xl font-bold tracking-tight">Set a new password</CardTitle>
        <CardDescription>Choose a new password for your EcoSync account.</CardDescription>
      </CardHeader>
      <CardContent>
        {error && <Alert variant="destructive" className="mb-5"><AlertTitle>Password reset failed</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
        {done ? (
          <Alert className="mb-2"><AlertTitle>Password updated</AlertTitle><AlertDescription>Your password has been reset. You can now sign in.</AlertDescription></Alert>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <AuthField id="password" label="New password" type="password" autoComplete="new-password" placeholder="At least 6 characters" icon={Lock} error={errors.password?.message} {...register("password")} />
            <AuthField id="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" placeholder="Re-enter password" icon={Lock} error={errors.confirmPassword?.message} {...register("confirmPassword")} />
            <Button type="submit" size="lg" disabled={isSubmitting} className="h-11 w-full rounded-lg text-sm font-semibold">
              {isSubmitting ? <><Loader2 className="size-4 animate-spin" />Updating...</> : "Reset password"}
            </Button>
          </form>
        )}
        <p className="mt-6 text-center text-sm text-muted-foreground"><Link href="/login" className="font-semibold text-primary underline-offset-4 hover:underline">Back to sign in</Link></p>
      </CardContent>
    </Card>
  );
}
