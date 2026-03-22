"use client";

import { useTranslations } from "next-intl";
import { useUser } from "@/hooks/useAuth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, type ProfileFormData } from "@/lib/validators";
import { profileApi } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { User, Mail, Phone, Save } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function ProfilePage() {
  const t = useTranslations("profile");
  const { data, isLoading } = useUser();
  const { setUser } = useAuthStore();
  const [saving, setSaving] = useState(false);

  const user = data?.data;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    values: user
      ? { name: user.name, email: user.email, phone: user.phone || "" }
      : undefined,
  });

  const onSubmit = async (data: ProfileFormData) => {
    setSaving(true);
    try {
      const res = await profileApi.update(data);
      setUser(res.data);
      toast.success(t("updateSuccess"));
    } catch {
      toast.error(t("updateError"));
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">{t("profile")}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-lg space-y-4">
        <Input
          label={t("name")}
          leftIcon={<User className="h-4 w-4" />}
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label={t("email")}
          type="email"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label={t("phone")}
          type="tel"
          leftIcon={<Phone className="h-4 w-4" />}
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Button type="submit" isLoading={saving}>
          <Save className="h-4 w-4" />
          {t("save")}
        </Button>
      </form>
    </div>
  );
}
