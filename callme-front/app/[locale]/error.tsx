"use client";

import { useTranslations } from "next-intl";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errors");

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <AlertTriangle className="mb-6 h-20 w-20 text-destructive" />
      <h1 className="mb-2 text-3xl font-bold text-foreground">{t("error")}</h1>
      <p className="mb-8 max-w-md text-muted-foreground">{t("errorDesc")}</p>
      <button
        onClick={reset}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <RefreshCw className="h-4 w-4" />
        {t("tryAgain")}
      </button>
    </div>
  );
}
