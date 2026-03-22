import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { Facebook, Twitter, Instagram, Youtube, MapPin, Phone, Mail } from "lucide-react";

export function Footer() {
  const t = useTranslations("footer");
  const locale = useLocale();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href={`/${locale}`} className="text-2xl font-bold text-primary">
              Call Me
            </Link>
            <p className="mt-3 text-sm text-muted leading-relaxed">
              {t("description")}
            </p>
            <div className="mt-4 flex gap-3">
              <SocialLink href="#" icon={Facebook} label="Facebook" />
              <SocialLink href="#" icon={Twitter} label="Twitter" />
              <SocialLink href="#" icon={Instagram} label="Instagram" />
              <SocialLink href="#" icon={Youtube} label="YouTube" />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-foreground uppercase tracking-wider">
              {t("quickLinks")}
            </h3>
            <ul className="space-y-2.5">
              <FooterLink href={`/${locale}/products`} label={t("shop")} />
              <FooterLink href={`/${locale}/categories`} label={t("categories")} />
              <FooterLink href={`/${locale}/brands`} label={t("brands")} />
              <FooterLink href={`/${locale}/about`} label={t("about")} />
              <FooterLink href={`/${locale}/contact`} label={t("contact")} />
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-foreground uppercase tracking-wider">
              {t("customerService")}
            </h3>
            <ul className="space-y-2.5">
              <FooterLink href={`/${locale}/account/orders`} label={t("trackOrder")} />
              <FooterLink href={`/${locale}/pages/returns`} label={t("returns")} />
              <FooterLink href={`/${locale}/pages/shipping`} label={t("shippingInfo")} />
              <FooterLink href={`/${locale}/pages/faq`} label={t("faq")} />
              <FooterLink href={`/${locale}/pages/privacy`} label={t("privacyPolicy")} />
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-foreground uppercase tracking-wider">
              {t("contactUs")}
            </h3>
            <ul className="space-y-3 text-sm text-muted">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0" />
                <span>{t("address")}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <a href="tel:+966500000000" className="hover:text-primary transition-colors">
                  +966 50 000 0000
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <a href="mailto:support@callme.sa" className="hover:text-primary transition-colors">
                  support@callme.sa
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 border-t border-border pt-6 text-center text-xs text-muted">
          <p>
            &copy; {new Date().getFullYear()} Call Me. {t("rights")}
          </p>
        </div>
      </div>
    </footer>
  );
}

function SocialLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-border/30 text-muted hover:bg-primary hover:text-white transition-colors"
      aria-label={label}
    >
      <Icon className="h-4 w-4" />
    </a>
  );
}

function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <li>
      <Link
        href={href}
        className="text-sm text-muted hover:text-primary transition-colors"
      >
        {label}
      </Link>
    </li>
  );
}
