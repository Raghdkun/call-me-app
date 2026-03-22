"use client";

import { useTranslations, useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterFormData } from "@/lib/validators";
import { useRegister } from "@/hooks/useAuth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { User, Mail, Lock, Phone, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function RegisterPage() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const registerMutation = useRegister();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register: formRegister,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterFormData) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="rounded-2xl border border-border bg-background p-8 shadow-sm">
      {/* Header */}
      <div className="mb-8 text-center">
        <Link href={`/${locale}`} className="text-2xl font-bold text-primary">
          Call Me
        </Link>
        <h1 className="mt-4 text-xl font-semibold text-foreground">
          {t("createAccount")}
        </h1>
        <p className="mt-1 text-sm text-muted">{t("registerSubtitle")}</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label={t("name")}
          placeholder={t("namePlaceholder")}
          leftIcon={<User className="h-4 w-4" />}
          error={errors.name?.message}
          {...formRegister("name")}
        />
        <Input
          label={t("email")}
          type="email"
          placeholder={t("emailPlaceholder")}
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...formRegister("email")}
        />
        <Input
          label={t("phone")}
          type="tel"
          placeholder={t("phonePlaceholder")}
          leftIcon={<Phone className="h-4 w-4" />}
          error={errors.phone?.message}
          {...formRegister("phone")}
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
          {...formRegister("password")}
        />
        <Input
          label={t("confirmPassword")}
          type="password"
          placeholder={t("confirmPasswordPlaceholder")}
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password_confirmation?.message}
          {...formRegister("password_confirmation")}
        />

        <Button
          type="submit"
          fullWidth
          isLoading={registerMutation.isPending}
        >
          {t("register")}
        </Button>
      </form>

      {/* Footer */}
      <p className="mt-6 text-center text-sm text-muted">
        {t("hasAccount")}{" "}
        <Link
          href={`/${locale}/login`}
          className="font-medium text-primary hover:underline"
        >
          {t("loginNow")}
        </Link>
      </p>
    </div>
  );
}
