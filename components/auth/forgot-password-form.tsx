"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AuthField } from "@/components/auth/form-field";
import { authClient } from "@/app/lib/auth-client";

const schema = z.object({ email: z.string().trim().email("Enter a valid email address") });
type Values = z.infer<typeof schema>;

export function ForgotPasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "" } });

  const onSubmit = async (values: Values) => {
    setError(null);
    const { error } = await authClient.requestPasswordReset({
      email: values.email,
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      setError(error.message || "Could not send reset email. Make sure email delivery is configured.");
      return;
    }
    setSent(true);
  };

  return (
    <Card className="border-border/70 shadow-lg shadow-emerald-950/5">
      <CardHeader>
        <CardTitle className="font-heading text-2xl font-bold tracking-tight">Forgot password</CardTitle>
        <CardDescription>Enter your email and we&apos;ll send a password reset link.</CardDescription>
      </CardHeader>
      <CardContent>
        {error && <Alert variant="destructive" className="mb-5"><AlertTitle>Could not send reset link</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
        {sent ? (
          <Alert className="mb-2"><AlertTitle>Check your email</AlertTitle><AlertDescription>If an account exists for that email, a reset link has been sent.</AlertDescription></Alert>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <AuthField id="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" icon={Mail} error={errors.email?.message} {...register("email")} />
            <Button type="submit" size="lg" disabled={isSubmitting} className="h-11 w-full rounded-lg text-sm font-semibold">
              {isSubmitting ? <><Loader2 className="size-4 animate-spin" />Sending...</> : <>Send reset link <ArrowRight className="size-4" /></>}
            </Button>
          </form>
        )}
        <p className="mt-6 text-center text-sm text-muted-foreground"><Link href="/login" className="font-semibold text-primary underline-offset-4 hover:underline">Back to sign in</Link></p>
      </CardContent>
    </Card>
  );
}
