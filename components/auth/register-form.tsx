"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { signIn, signUp } from "@/app/lib/auth-client";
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
import { registerSchema, type RegisterValues } from "@/lib/validation/auth";

type RegisterFormProps = {
  googleEnabled: boolean;
};

export function RegisterForm({ googleEnabled }: RegisterFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
    },
  });

  const busy = isSubmitting || redirecting;

  const onSubmit = async (values: RegisterValues) => {
    setFormError(null);
    const { error } = await signUp.email({
      email: values.email,
      password: values.password,
      name: values.fullName,
      phoneNumber: values.phoneNumber,
      callbackURL: "/auth/continue",
    });

    if (error) {
      setFormError(getAuthErrorMessage(error));
      return;
    }

    setRedirecting(true);
    toast.success("Account created! Welcome to EcoSync.");
    router.replace("/auth/continue");
    router.refresh();
  };

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setGoogleLoading(true);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: "/auth/continue",
      errorCallbackURL: "/register?reason=oauth_error",
    });
    if (error) {
      setFormError(getAuthErrorMessage(error));
      setGoogleLoading(false);
    }
  };

  return (
    <div className="animate-fade-up w-full max-w-lg">
      <div className="mb-7 space-y-2">
        <span className="inline-flex items-center rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
          Join EcoSync
        </span>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          Create your customer account
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Request waste pickups, follow every collection, and help build a
          cleaner community.
        </p>
      </div>

      <Card className="[--card-spacing:--spacing(6)] border border-border/70 shadow-xl shadow-emerald-950/5 dark:shadow-black/30">
        <CardHeader>
          <CardTitle className="text-lg">Your details</CardTitle>
          <CardDescription>
            All fields are required. Public registration creates customer
            accounts only.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {formError && (
            <Alert variant="destructive" className="mb-5">
              <AlertCircle className="size-4" />
              <AlertTitle>Unable to create account</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
            <AuthField
              id="fullName"
              label="Full name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Ayesha Rahman"
              icon={User}
              error={errors.fullName?.message}
              {...register("fullName")}
            />
            <div className="grid gap-4 sm:grid-cols-2">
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
                id="phoneNumber"
                label="Phone number"
                type="tel"
                autoComplete="tel"
                placeholder="+880 1712 345678"
                icon={Phone}
                error={errors.phoneNumber?.message}
                {...register("phoneNumber")}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <AuthField
                id="password"
                label="Password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 6 characters"
                icon={Lock}
                error={errors.password?.message}
                {...register("password")}
              />
              <AuthField
                id="confirmPassword"
                label="Confirm password"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat your password"
                icon={Lock}
                error={errors.confirmPassword?.message}
                {...register("confirmPassword")}
              />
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
                  {redirecting ? "Redirecting..." : "Creating account..."}
                </>
              ) : (
                <>
                  Create account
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
                  or sign up with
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
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary underline-offset-4 transition-colors hover:text-primary/80 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
