"use client";

import { useTranslations, useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginFormData } from "@/lib/validators";
import { useLogin } from "@/hooks/useAuth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function LoginPage() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const login = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => {
    login.mutate(data);
  };

  return (
    <div className="rounded-2xl border border-border bg-background p-8 shadow-sm">
      {/* Header */}
      <div className="mb-8 text-center">
        <Link href={`/${locale}`} className="text-2xl font-bold text-primary">
          Call Me
        </Link>
        <h1 className="mt-4 text-xl font-semibold text-foreground">
          {t("welcomeBack")}
        </h1>
        <p className="mt-1 text-sm text-muted">{t("loginSubtitle")}</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label={t("email")}
          type="email"
          placeholder={t("emailPlaceholder")}
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label={t("password")}
          type={showPassword ? "text" : "password"}
          placeholder={t("passwordPlaceholder")}
          leftIcon={<Lock className="h-4 w-4" />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-muted hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          }
          error={errors.password?.message}
          {...register("password")}
        />

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" className="rounded border-border" />
            <span className="text-muted">{t("rememberMe")}</span>
          </label>
          <Link
            href={`/${locale}/forgot-password`}
            className="font-medium text-primary hover:underline"
          >
            {t("forgotPassword")}
          </Link>
        </div>

        <Button
          type="submit"
          fullWidth
          isLoading={login.isPending}
        >
          {t("login")}
        </Button>
      </form>

      {/* Footer */}
      <p className="mt-6 text-center text-sm text-muted">
        {t("noAccount")}{" "}
        <Link
          href={`/${locale}/register`}
          className="font-medium text-primary hover:underline"
        >
          {t("registerNow")}
        </Link>
      </p>
    </div>
  );
}
