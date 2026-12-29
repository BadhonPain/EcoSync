"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight, Info, Loader2, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { signIn } from "@/app/lib/auth-client";
import { AuthField } from "@/components/auth/form-field";
import { GoogleIcon } from "@/components/auth/google-icon";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getAuthErrorMessage } from "@/lib/auth-utils";
import { loginSchema, type LoginValues } from "@/lib/validation/auth";

type LoginFormProps = {
  googleEnabled: boolean;
  reason?: string;
};

export function LoginForm({ googleEnabled, reason }: LoginFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const busy = isSubmitting || redirecting;

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    const { error } = await signIn.email({
      email: values.email,
      password: values.password,
      rememberMe: true,
    });

    if (error) {
      setFormError(getAuthErrorMessage(error));
      return;
    }

    setRedirecting(true);
    toast.success("Welcome back! Taking you to your dashboard...");
    router.replace("/auth/continue");
    router.refresh();
  };

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setGoogleLoading(true);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: "/auth/continue",
      errorCallbackURL: "/login?reason=oauth_error",
    });
    if (error) {
      setFormError(getAuthErrorMessage(error));
      setGoogleLoading(false);
    }
  };

  return (
    <div className="animate-fade-up w-full max-w-md">
      <div className="mb-7 space-y-2">
        <span className="inline-flex items-center rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
          Welcome back
        </span>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          Sign in to your account
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Manage your waste pickups, track collections, and keep your community
          clean.
        </p>
      </div>

      {reason === "unauthenticated" && (
        <Alert className="mb-4 border-primary/20 bg-primary/5">
          <Info className="size-4 text-primary" />
          <AlertTitle>Sign in required</AlertTitle>
          <AlertDescription>
            Please sign in to open your dashboard.
          </AlertDescription>
        </Alert>
      )}
      {reason === "session_expired" && (
        <Alert className="mb-4 border-primary/20 bg-primary/5">
          <Info className="size-4 text-primary" />
          <AlertTitle>Session ended</AlertTitle>
          <AlertDescription>
            Your session is no longer valid. Please sign in again.
          </AlertDescription>
        </Alert>
      )}
      {reason === "oauth_error" && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="size-4" />
          <AlertTitle>Google sign-in failed</AlertTitle>
          <AlertDescription>
            We could not complete Google sign-in. Please try again or use your
            email and password.
          </AlertDescription>
        </Alert>
      )}

      <Card className="[--card-spacing:--spacing(6)] border border-border/70 shadow-xl shadow-emerald-950/5 dark:shadow-black/30">
        <CardHeader>
          <CardTitle className="text-lg">Account access</CardTitle>
          <CardDescription>
            Enter your credentials to continue to EcoSync.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {formError && (
            <Alert variant="destructive" className="mb-5">
              <AlertCircle className="size-4" />
              <AlertTitle>Unable to sign in</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
            <AuthField
              id="email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              icon={Mail}
              error={errors.email?.message}
              {...register("email")}
            />
            <AuthField
              id="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              icon={Lock}
              error={errors.password?.message}
              {...register("password")}
            />
            <div className="flex justify-end">
              <Link href="/forgot-password" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={busy || googleLoading}
              className="mt-1 h-11 w-full rounded-lg text-sm font-semibold shadow-md shadow-primary/20"
            >
              {isSubmitting || redirecting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {redirecting ? "Redirecting..." : "Signing in..."}
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>

          {googleEnabled && (
            <>
              <div className="my-5 flex items-center gap-3">
                <Separator className="flex-1" />
                <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                  or continue with
                </span>
                <Separator className="flex-1" />
              </div>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleGoogleSignIn}
                disabled={googleLoading || busy}
                className="h-11 w-full rounded-lg text-sm font-medium"
              >
                {googleLoading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <GoogleIcon className="size-4" />
                )}
                {googleLoading
                  ? "Connecting to Google..."
                  : "Continue with Google"}
              </Button>
            </>
          )}

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New to EcoSync?{" "}
            <Link
              href="/register"
              className="font-semibold text-primary underline-offset-4 transition-colors hover:text-primary/80 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
