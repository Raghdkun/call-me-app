"use client";

import { useTranslations, useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPasswordSchema, type ForgotPasswordFormData } from "@/lib/validators";
import { useForgotPassword } from "@/hooks/useAuth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { Mail, ArrowLeft } from "lucide-react";

export default function ForgotPasswordPage() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const forgotPassword = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    forgotPassword.mutate(data);
  };

  return (
    <div className="rounded-2xl border border-border bg-background p-8 shadow-sm">
      <div className="mb-8 text-center">
        <Link href={`/${locale}`} className="text-2xl font-bold text-primary">
          Call Me
        </Link>
        <h1 className="mt-4 text-xl font-semibold text-foreground">
          {t("forgotPassword")}
        </h1>
        <p className="mt-1 text-sm text-muted">{t("forgotPasswordSubtitle")}</p>
      </div>

      {forgotPassword.isSuccess ? (
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
            <Mail className="h-8 w-8 text-success" />
          </div>
          <p className="text-sm text-muted">{t("resetEmailSent")}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label={t("email")}
            type="email"
            placeholder={t("emailPlaceholder")}
            leftIcon={<Mail className="h-4 w-4" />}
            error={errors.email?.message}
            {...register("email")}
          />
          <Button type="submit" fullWidth isLoading={forgotPassword.isPending}>
            {t("sendResetLink")}
          </Button>
        </form>
      )}

      <div className="mt-6 text-center">
        <Link
          href={`/${locale}/login`}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {t("backToLogin")}
        </Link>
      </div>
    </div>
  );
}
