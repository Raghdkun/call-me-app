"use client";

import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { changePasswordSchema, type ChangePasswordFormData } from "@/lib/validators";
import { profileApi } from "@/lib/api";
import { useAppStore } from "@/stores/appStore";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Lock, Globe, Palette, Save } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function SettingsPage() {
  const t = useTranslations("settings");
  const { displayCurrency, setDisplayCurrency, isDarkMode, toggleDarkMode } = useAppStore();
  const [changingPassword, setChangingPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onChangePassword = async (data: ChangePasswordFormData) => {
    setChangingPassword(true);
    try {
      await profileApi.changePassword(data);
      toast.success(t("passwordChanged"));
      reset();
    } catch {
      toast.error(t("passwordChangeError"));
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">{t("settings")}</h1>

      {/* Change Password */}
      <section className="mb-8 rounded-lg border border-border bg-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Lock className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">{t("changePassword")}</h2>
        </div>
        <form onSubmit={handleSubmit(onChangePassword)} className="max-w-md space-y-4">
          <Input
            label={t("currentPassword")}
            type="password"
            error={errors.current_password?.message}
            {...register("current_password")}
          />
          <Input
            label={t("newPassword")}
            type="password"
            error={errors.password?.message}
            {...register("password")}
          />
          <Input
            label={t("confirmNewPassword")}
            type="password"
            error={errors.password_confirmation?.message}
            {...register("password_confirmation")}
          />
          <Button type="submit" isLoading={changingPassword}>
            <Save className="h-4 w-4" />
            {t("updatePassword")}
          </Button>
        </form>
      </section>

      {/* Preferences */}
      <section className="mb-8 rounded-lg border border-border bg-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Globe className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">{t("preferences")}</h2>
        </div>
        <div className="max-w-md space-y-4">
          <Select
            label={t("currency")}
            value={displayCurrency}
            onChange={(e) => setDisplayCurrency(e.target.value)}
            options={[
              { value: "SAR", label: "SAR - Saudi Riyal" },
              { value: "USD", label: "USD - US Dollar" },
              { value: "EUR", label: "EUR - Euro" },
              { value: "AED", label: "AED - UAE Dirham" },
              { value: "KWD", label: "KWD - Kuwaiti Dinar" },
            ]}
          />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-foreground">{t("darkMode")}</span>
            </div>
            <button
              type="button"
              onClick={toggleDarkMode}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                isDarkMode ? "bg-primary" : "bg-muted"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  isDarkMode ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="rounded-lg border border-destructive/30 bg-destructive/5 p-6">
        <h2 className="mb-2 text-lg font-semibold text-destructive">{t("dangerZone")}</h2>
        <p className="mb-4 text-sm text-muted-foreground">{t("deleteAccountDesc")}</p>
        <Button variant="destructive" size="sm">
          {t("deleteAccount")}
        </Button>
      </section>
    </div>
  );
}
