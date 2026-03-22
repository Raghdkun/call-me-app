"use client";

import { useTranslations, useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addressSchema, type AddressFormData } from "@/lib/validators";
import { useCart } from "@/hooks/useCart";
import { useShippingMethods } from "@/hooks/useOrders";
import { useUser } from "@/hooks/useAuth";
import { orderApi } from "@/lib/api/orders";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cartStore";
import Image from "next/image";

export default function CheckoutPage() {
  const t = useTranslations("checkout");
  const locale = useLocale();
  const router = useRouter();
  const { items, subtotal } = useCart();
  const { data: userData } = useUser();
  const { data: shippingData, isLoading: shippingLoading } = useShippingMethods();
  const { clearCart } = useCartStore();

  const [selectedShipping, setSelectedShipping] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<"address" | "payment" | "review">("address");

  const shippingMethods = shippingData?.data || [];
  const selectedShippingMethod = shippingMethods.find(
    (m: { id: number }) => m.id === selectedShipping
  );
  const shippingCost = selectedShippingMethod?.price || 0;
  const total = subtotal() + shippingCost;

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      name: userData?.data?.name || "",
      phone: userData?.data?.phone || "",
      country: "SA",
      address_line_1: "",
      city: "",
      state: "",
    },
  });

  const onSubmitAddress = () => {
    setStep("payment");
  };

  const handlePlaceOrder = async () => {
    const address = getValues();
    setIsSubmitting(true);
    try {
      const res = await orderApi.checkout({
        shipping_address: address,
        billing_address: address,
        shipping_method_id: selectedShipping!,
        payment_method: paymentMethod,
        items: items.map((item) => ({
          product_id: item.product_id,
          variant_id: item.variant_id,
          quantity: item.quantity,
        })),
      });
      clearCart();
      toast.success(t("orderPlaced"));
      router.push(`/${locale}/account/orders/${res.data.id}`);
    } catch {
      toast.error(t("orderError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    router.push(`/${locale}/cart`);
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumbs
        items={[
          { label: t("cart"), href: `/${locale}/cart` },
          { label: t("checkout") },
        ]}
        className="mb-6"
      />
      <h1 className="mb-8 text-2xl font-bold text-foreground">{t("checkout")}</h1>

      {/* Steps indicator */}
      <div className="mb-8 flex items-center justify-center gap-4">
        {(["address", "payment", "review"] as const).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                step === s
                  ? "bg-primary text-white"
                  : i < ["address", "payment", "review"].indexOf(step)
                  ? "bg-success text-white"
                  : "bg-surface text-muted"
              }`}
            >
              {i + 1}
            </div>
            <span className={`text-sm ${step === s ? "font-semibold text-foreground" : "text-muted"}`}>
              {t(s)}
            </span>
            {i < 2 && <div className="mx-2 h-px w-8 bg-border" />}
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main content */}
        <div className="lg:col-span-2">
          {step === "address" && (
            <form onSubmit={handleSubmit(onSubmitAddress)} className="space-y-4 rounded-xl border border-border p-6">
              <h2 className="text-lg font-semibold">{t("shippingAddress")}</h2>
              <Input label={t("name")} error={errors.name?.message} {...register("name")} />
              <Input label={t("phone")} type="tel" error={errors.phone?.message} {...register("phone")} />
              <Input label={t("addressLine1")} error={errors.address_line_1?.message} {...register("address_line_1")} />
              <Input label={t("addressLine2")} {...register("address_line_2")} />
              <div className="grid gap-4 md:grid-cols-3">
                <Input label={t("city")} error={errors.city?.message} {...register("city")} />
                <Input label={t("state")} error={errors.state?.message} {...register("state")} />
                <Input label={t("postalCode")} error={errors.postal_code?.message} {...register("postal_code")} />
              </div>

              {/* Shipping method */}
              <div className="mt-6">
                <h3 className="mb-3 text-sm font-semibold">{t("shippingMethod")}</h3>
                {shippingLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <div className="space-y-2">
                    {shippingMethods.map((method: { id: number; name: string; price: number; estimated_days: number }) => (
                      <label
                        key={method.id}
                        className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${
                          selectedShipping === method.id ? "border-primary bg-primary/5" : "border-border hover:border-primary"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="shipping"
                            checked={selectedShipping === method.id}
                            onChange={() => setSelectedShipping(method.id)}
                            className="text-primary"
                          />
                          <div>
                            <p className="text-sm font-medium">{method.name}</p>
                            <p className="text-xs text-muted">{method.estimated_days}</p>
                          </div>
                        </div>
                        <PriceDisplay price={method.price} size="sm" />
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <Button type="submit" fullWidth disabled={!selectedShipping}>
                {t("continueToPayment")}
              </Button>
            </form>
          )}

          {step === "payment" && (
            <div className="space-y-4 rounded-xl border border-border p-6">
              <h2 className="text-lg font-semibold">{t("paymentMethod")}</h2>
              <div className="space-y-2">
                {[
                  { value: "cod", label: t("cashOnDelivery") },
                  { value: "card", label: t("creditCard") },
                  { value: "bank_transfer", label: t("bankTransfer") },
                ].map((method) => (
                  <label
                    key={method.value}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                      paymentMethod === method.value ? "border-primary bg-primary/5" : "border-border hover:border-primary"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === method.value}
                      onChange={() => setPaymentMethod(method.value)}
                      className="text-primary"
                    />
                    <span className="text-sm font-medium">{method.label}</span>
                  </label>
                ))}
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep("address")}>
                  {t("back")}
                </Button>
                <Button fullWidth onClick={() => setStep("review")}>
                  {t("reviewOrder")}
                </Button>
              </div>
            </div>
          )}

          {step === "review" && (
            <div className="space-y-4 rounded-xl border border-border p-6">
              <h2 className="text-lg font-semibold">{t("reviewOrder")}</h2>
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={`${item.product_id}-${item.variant_id || 0}`} className="flex items-center gap-3">
                    {item.image_url && (
                      <Image src={item.image_url} alt={item.product_name} width={48} height={48} className="rounded-lg object-cover" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.product_name}</p>
                      <p className="text-xs text-muted">x{item.quantity}</p>
                    </div>
                    <PriceDisplay price={item.price * item.quantity} size="sm" />
                  </div>
                ))}
              </div>
              <div className="flex gap-3 pt-4">
                <Button variant="outline" onClick={() => setStep("payment")}>
                  {t("back")}
                </Button>
                <Button fullWidth isLoading={isSubmitting} onClick={handlePlaceOrder}>
                  {t("placeOrder")}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Order summary sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold mb-4">{t("orderSummary")}</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">{t("subtotal")}</span>
                <PriceDisplay price={subtotal()} size="sm" />
              </div>
              <div className="flex justify-between">
                <span className="text-muted">{t("shipping")}</span>
                <PriceDisplay price={shippingCost} size="sm" />
              </div>
              <div className="flex justify-between border-t border-border pt-3 font-semibold text-base">
                <span>{t("total")}</span>
                <PriceDisplay price={total} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
