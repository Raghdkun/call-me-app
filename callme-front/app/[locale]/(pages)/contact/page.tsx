"use client";

import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactSchema, type ContactFormData } from "@/lib/validators";
import { contactApi } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Mail, Phone, MapPin, Clock, Send } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

const contactInfo = [
  { icon: Phone, key: "phone", value: "+966 50 000 0000" },
  { icon: Mail, key: "email", value: "support@callme.sa" },
  { icon: MapPin, key: "address", value: "Riyadh, Saudi Arabia" },
  { icon: Clock, key: "hours", value: "Sun - Thu: 9AM - 6PM" },
];

export default function ContactPage() {
  const t = useTranslations("contact");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    setSubmitting(true);
    try {
      await contactApi.submit(data);
      toast.success(t("submitSuccess"));
      setSubmitted(true);
      reset();
    } catch {
      toast.error(t("submitError"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl py-8">
      <h1 className="mb-2 text-center text-3xl font-bold text-foreground md:text-4xl">
        {t("title")}
      </h1>
      <p className="mb-10 text-center text-muted-foreground">{t("subtitle")}</p>

      <div className="grid gap-8 md:grid-cols-3">
        {/* Contact Info */}
        <div className="space-y-6">
          {contactInfo.map(({ icon: Icon, key, value }) => (
            <div key={key} className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">{t(`info.${key}`)}</h3>
                <p className="text-sm text-muted-foreground">{value}</p>
              </div>
            </div>
          ))}

          {/* Map placeholder */}
          <div className="mt-6 h-48 rounded-lg bg-muted flex items-center justify-center">
            <MapPin className="h-8 w-8 text-muted-foreground" />
          </div>
        </div>

        {/* Contact Form */}
        <div className="md:col-span-2">
          {submitted ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-success/30 bg-success/5 p-12">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
                <Send className="h-8 w-8 text-success" />
              </div>
              <h2 className="mb-2 text-xl font-semibold text-foreground">{t("thankYou")}</h2>
              <p className="text-center text-muted-foreground">{t("thankYouDesc")}</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setSubmitted(false)}
              >
                {t("sendAnother")}
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="rounded-lg border border-border bg-card p-6 space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label={t("name")}
                  error={errors.name?.message}
                  {...register("name")}
                />
                <Input
                  label={t("email")}
                  type="email"
                  error={errors.email?.message}
                  {...register("email")}
                />
              </div>
              <Input
                label={t("phone")}
                type="tel"
                error={errors.phone?.message}
                {...register("phone")}
              />
              <Input
                label={t("subject")}
                error={errors.subject?.message}
                {...register("subject")}
              />
              <Textarea
                label={t("message")}
                rows={5}
                error={errors.message?.message}
                {...register("message")}
              />
              <Button type="submit" isLoading={submitting} className="w-full">
                <Send className="h-4 w-4" />
                {t("send")}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
