"use client";

import { useTranslations, useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema, type ResetPasswordFormData } from "@/lib/validators";
import { useResetPassword } from "@/hooks/useAuth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { Lock } from "lucide-react";
import { useSearchParams } from "next/navigation";

export default function ResetPasswordPage() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const resetPassword = useResetPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: searchParams.get("token") || "",
      email: searchParams.get("email") || "",
    },
  });

  const onSubmit = (data: ResetPasswordFormData) => {
    resetPassword.mutate(data);
  };

  return (
    <div className="rounded-2xl border border-border bg-background p-8 shadow-sm">
      <div className="mb-8 text-center">
        <Link href={`/${locale}`} className="text-2xl font-bold text-primary">
          Call Me
        </Link>
        <h1 className="mt-4 text-xl font-semibold text-foreground">
          {t("resetPassword")}
        </h1>
        <p className="mt-1 text-sm text-muted">{t("resetPasswordSubtitle")}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <input type="hidden" {...register("token")} />
        <input type="hidden" {...register("email")} />
        <Input
          label={t("newPassword")}
          type="password"
          placeholder={t("newPasswordPlaceholder")}
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          {...register("password")}
        />
        <Input
          label={t("confirmPassword")}
          type="password"
          placeholder={t("confirmPasswordPlaceholder")}
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password_confirmation?.message}
          {...register("password_confirmation")}
        />
        <Button type="submit" fullWidth isLoading={resetPassword.isPending}>
          {t("resetPassword")}
        </Button>
      </form>
    </div>
  );
}
