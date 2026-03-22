"use client";

import { useTranslations } from "next-intl";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { addressApi } from "@/lib/api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addressSchema, type AddressFormData } from "@/lib/validators";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Phone,
  Home,
  Building,
} from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import type { Address } from "@/types/user";

export default function AddressesPage() {
  const t = useTranslations("addresses");
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["addresses"],
    queryFn: () => addressApi.list(),
  });

  const addresses: Address[] = data?.data || [];

  const createMutation = useMutation({
    mutationFn: (data: AddressFormData) => addressApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      setIsModalOpen(false);
      toast.success(t("addSuccess"));
    },
    onError: () => toast.error(t("addError")),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: AddressFormData }) =>
      addressApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      setIsModalOpen(false);
      setEditingAddress(null);
      toast.success(t("updateSuccess"));
    },
    onError: () => toast.error(t("updateError")),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => addressApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast.success(t("deleteSuccess"));
    },
    onError: () => toast.error(t("deleteError")),
  });

  const defaultMutation = useMutation({
    mutationFn: (id: number) => addressApi.setDefault(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast.success(t("defaultSuccess"));
    },
  });

  const handleEdit = (address: Address) => {
    setEditingAddress(address);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setEditingAddress(null);
  };

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold text-foreground">{t("addresses")}</h1>
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">{t("addresses")}</h1>
        <Button onClick={() => setIsModalOpen(true)} size="sm">
          <Plus className="h-4 w-4" />
          {t("addAddress")}
        </Button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-12 w-12" />}
          title={t("noAddresses")}
          description={t("noAddressesDesc")}
          action={
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="h-4 w-4" />
              {t("addAddress")}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <div
              key={address.id}
              className={`relative rounded-lg border bg-card p-4 ${
                address.is_default
                  ? "border-primary ring-1 ring-primary/20"
                  : "border-border"
              }`}
            >
              {address.is_default && (
                <span className="absolute -top-2 right-3 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                  {t("default")}
                </span>
              )}

              <div className="mb-3 flex items-center gap-2">
                {address.type === "home" ? (
                  <Home className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Building className="h-4 w-4 text-muted-foreground" />
                )}
                <span className="font-semibold text-foreground">{address.label || address.type}</span>
              </div>

              <div className="space-y-1 text-sm text-muted-foreground">
                <p>{address.name}</p>
                <p>{address.address_line_1}</p>
                {address.address_line_2 && <p>{address.address_line_2}</p>}
                <p>
                  {address.city}, {address.state} {address.postal_code}
                </p>
                <p>{address.country}</p>
                {address.phone && (
                  <p className="flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    {address.phone}
                  </p>
                )}
              </div>

              <div className="mt-3 flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => handleEdit(address)}>
                  <Pencil className="h-3 w-3" />
                  {t("edit")}
                </Button>
                {!address.is_default && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => defaultMutation.mutate(address.id)}
                  >
                    {t("setDefault")}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => deleteMutation.mutate(address.id)}
                >
                  <Trash2 className="h-3 w-3" />
                  {t("delete")}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={handleClose} title={editingAddress ? t("editAddress") : t("addAddress")}>
        <AddressForm
          address={editingAddress}
          isLoading={createMutation.isPending || updateMutation.isPending}
          onSubmit={(data) => {
            if (editingAddress) {
              updateMutation.mutate({ id: editingAddress.id, data });
            } else {
              createMutation.mutate(data);
            }
          }}
          onCancel={handleClose}
        />
      </Modal>
    </div>
  );
}

function AddressForm({
  address,
  isLoading,
  onSubmit,
  onCancel,
}: {
  address: Address | null;
  isLoading: boolean;
  onSubmit: (data: AddressFormData) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("addresses");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: address
      ? {
          label: address.label || "",
          name: address.name,
          phone: address.phone || "",
          address_line_1: address.address_line_1,
          address_line_2: address.address_line_2 || "",
          city: address.city,
          state: address.state,
          postal_code: address.postal_code || "",
          country: address.country,
          type: address.type || "home",
          is_default: address.is_default || false,
        }
      : { type: "home", is_default: false },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={t("label")} error={errors.label?.message} {...register("label")} />
        <Input label={t("name")} error={errors.name?.message} {...register("name")} />
      </div>
      <Input label={t("phone")} type="tel" error={errors.phone?.message} {...register("phone")} />
      <Input
        label={t("addressLine1")}
        error={errors.address_line_1?.message}
        {...register("address_line_1")}
      />
      <Input
        label={t("addressLine2")}
        error={errors.address_line_2?.message}
        {...register("address_line_2")}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label={t("city")} error={errors.city?.message} {...register("city")} />
        <Input label={t("state")} error={errors.state?.message} {...register("state")} />
        <Input
          label={t("postalCode")}
          error={errors.postal_code?.message}
          {...register("postal_code")}
        />
      </div>
      <Input label={t("country")} error={errors.country?.message} {...register("country")} />

      <div className="flex items-center gap-2">
        <input type="checkbox" id="is_default" {...register("is_default")} className="rounded" />
        <label htmlFor="is_default" className="text-sm text-muted-foreground">
          {t("makeDefault")}
        </label>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button type="submit" isLoading={isLoading}>
          {address ? t("update") : t("add")}
        </Button>
      </div>
    </form>
  );
}
