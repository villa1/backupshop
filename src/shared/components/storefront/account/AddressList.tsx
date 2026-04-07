"use client";

import { useState, useEffect } from "react";
import { Card } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { Skeleton } from "@/shared/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog";
import { MapPin, Edit, Trash2, Star, Plus } from "lucide-react";
import { AddressFormDialog } from "./AddressFormDialog";
import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from "@/shared/lib/actions/address-actions";
import { toast } from "sonner";
import type { Address, AddressFormData } from "@/shared/lib/data/types/ecommerce";

// Map Prisma camelCase address to component snake_case
function mapAddress(a: any): Address {
  return {
    id: a.id,
    customer_id: a.customerId,
    label: a.label,
    recipient_name: a.recipientName,
    phone: a.phone,
    address_line_1: a.addressLine1 || a.streetAddress,
    address_line_2: a.addressLine2 || null,
    city: a.city,
    province: a.province,
    postal_code: a.postalCode,
    is_default: a.isDefault,
    created_at: a.createdAt?.toISOString?.() || a.createdAt,
    updated_at: a.updatedAt?.toISOString?.() || a.updatedAt,
  };
}

export function AddressList() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [deletingAddressId, setDeletingAddressId] = useState<string | null>(null);

  useEffect(() => {
    getAddresses().then((data) => {
      setAddresses(data.map(mapAddress));
      setIsLoading(false);
    });
  }, []);

  const handleAdd = () => {
    setEditingAddress(null);
    setShowFormDialog(true);
  };

  const handleEdit = (address: Address) => {
    setEditingAddress(address);
    setShowFormDialog(true);
  };

  const handleFormSubmit = async (data: AddressFormData) => {
    if (editingAddress) {
      const result = await updateAddress(editingAddress.id, {
        label: data.label,
        recipientName: data.recipient_name,
        phone: data.phone,
        addressLine1: data.address_line_1,
        addressLine2: data.address_line_2,
        city: data.city,
        province: data.province,
        postalCode: data.postal_code,
        isDefault: data.is_default,
      });
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Alamat diperbarui");
      }
    } else {
      const result = await createAddress({
        label: data.label,
        recipientName: data.recipient_name,
        phone: data.phone,
        addressLine1: data.address_line_1,
        addressLine2: data.address_line_2,
        city: data.city,
        province: data.province,
        postalCode: data.postal_code,
        isDefault: data.is_default,
      });
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Alamat ditambahkan");
      }
    }
    // Refresh addresses
    const fresh = await getAddresses();
    setAddresses(fresh.map(mapAddress));
    setShowFormDialog(false);
  };

  const handleDelete = async () => {
    if (deletingAddressId) {
      await deleteAddress(deletingAddressId);
      setAddresses((prev) => prev.filter((a) => a.id !== deletingAddressId));
      setDeletingAddressId(null);
      toast.success("Alamat dihapus");
    }
  };

  const handleSetDefault = async (id: string) => {
    await updateAddress(id, { isDefault: true });
    const fresh = await getAddresses();
    setAddresses(fresh.map(mapAddress));
    toast.success("Alamat utama diperbarui");
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-9 w-32 rounded-md" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="border-border bg-card space-y-3 rounded-xl border p-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-40" />
              <Skeleton className="h-3 w-56" />
              <Skeleton className="h-3 w-36" />
              <div className="flex gap-2 pt-2">
                <Skeleton className="h-8 w-28 rounded-md" />
                <Skeleton className="h-8 w-8 rounded-md" />
                <Skeleton className="h-8 w-8 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Alamat Pengiriman</h3>
        <Button onClick={handleAdd} size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Tambah Alamat
        </Button>
      </div>

      {addresses.length === 0 ? (
        <Card className="p-8 text-center">
          <MapPin className="text-muted-foreground/50 mx-auto mb-4 h-12 w-12" />
          <p className="text-muted-foreground mb-4">Belum ada alamat tersimpan</p>
          <Button onClick={handleAdd}>Tambah Alamat Pertama</Button>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <Card key={address.id} className="relative p-4">
              {address.is_default && (
                <Badge className="absolute top-3 right-3" variant="secondary">
                  <Star className="mr-1 h-3 w-3 fill-current" />
                  Utama
                </Badge>
              )}

              <div className="pr-16">
                <p className="font-medium">{address.label}</p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {address.recipient_name} • {address.phone}
                </p>
                <p className="mt-2 text-sm">
                  {address.address_line_1}
                  {address.address_line_2 && `, ${address.address_line_2}`}
                </p>
                <p className="text-muted-foreground text-sm">
                  {address.city}, {address.province} {address.postal_code}
                </p>
              </div>

              <div className="mt-4 flex gap-2">
                {!address.is_default && (
                  <Button variant="outline" size="sm" onClick={() => handleSetDefault(address.id)}>
                    Jadikan Utama
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handleEdit(address)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive h-8 w-8"
                  onClick={() => setDeletingAddressId(address.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Form Dialog */}
      <AddressFormDialog
        open={showFormDialog}
        onOpenChange={setShowFormDialog}
        address={editingAddress}
        onSubmit={handleFormSubmit}
        isLoading={false}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingAddressId} onOpenChange={() => setDeletingAddressId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Alamat</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus alamat ini? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
