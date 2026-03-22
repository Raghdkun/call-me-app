import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { SearchX } from "lucide-react";

export default function NotFound() {
  const t = useTranslations("errors");

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <SearchX className="mb-6 h-20 w-20 text-muted-foreground" />
      <h1 className="mb-2 text-4xl font-bold text-foreground">404</h1>
      <h2 className="mb-4 text-xl text-foreground">{t("notFound")}</h2>
      <p className="mb-8 max-w-md text-muted-foreground">{t("notFoundDesc")}</p>
      <Link
        href="/"
        className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        {t("backHome")}
      </Link>
    </div>
  );
}
