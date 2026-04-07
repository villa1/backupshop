"use client";

import { useState, useRef } from "react";
import { Card } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import { MapPin, Plus, Star } from "lucide-react";
import { FormSection } from "@/shared/components/semantic/FormSection";
import type { Address } from "./types";
import { getCheckoutAddresses } from "@/shared/lib/actions/address-actions";
import { AddressForm } from "./AddressForm";

interface AddressSelectorProps {
  initialAddresses: Address[];
  selectedId: string | null;
  onSelect: (id: string, address?: Address) => void;
}

export function AddressSelector({ initialAddresses, selectedId, onSelect }: AddressSelectorProps) {
  // ── Single owner of addresses[] — initialized from server-fetched DTOs ──
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [showForm, setShowForm] = useState(false);

  // ── Stale async guard ──
  // Prevents race condition: if user clicks another address while
  // handleAddressCreated is awaiting server, stale response is discarded.
  // useRef is safe here — only accessed in event handlers, NOT during render.
  const requestIdRef = useRef(0);

  // Event-driven refresh: ONLY after user creates a new address
  // Server action returns pre-mapped DTOs — no client-side mapping needed
  const handleAddressCreated = async (addressId: string) => {
    const thisRequest = ++requestIdRef.current;
    setShowForm(false);
    const updated = await getCheckoutAddresses();

    // Discard stale response — user may have interacted since await
    if (thisRequest !== requestIdRef.current) return;

    setAddresses(updated);
    onSelect(addressId, updated.find((a) => a.id === addressId));
  };

  return (
    <FormSection
      title="Alamat Pengiriman"
      icon={<MapPin className="h-5 w-5" />}
      action={
        !showForm ? (
          <Button variant="outline" size="sm" onClick={() => setShowForm(true)}>
            <Plus className="mr-1 h-4 w-4" />
            Tambah
          </Button>
        ) : undefined
      }
    >
      {showForm && (
        <Card className="p-4">
          <AddressForm onSuccess={handleAddressCreated} onCancel={() => setShowForm(false)} />
        </Card>
      )}
      {addresses.length === 0 && !showForm ? (
        <Card className="p-6 text-center">
          <MapPin className="text-muted-foreground/50 mx-auto mb-3 h-10 w-10" />
          <p className="text-muted-foreground mb-4">Anda belum memiliki alamat tersimpan</p>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Alamat
          </Button>
        </Card>
      ) : (
        <RadioGroup
          value={selectedId || ""}
          onValueChange={(id) => {
            const addr = addresses.find((a) => a.id === id);
            onSelect(id, addr);
          }}
        >
          <div className="grid gap-3">
            {addresses.map((address) => (
              <Card
                key={address.id}
                className={`hover:border-primary cursor-pointer p-4 transition-all ${selectedId === address.id ? "border-primary bg-primary/5 ring-primary ring-1" : ""}`}
                onClick={() => onSelect(address.id, address)}
              >
                <div className="flex items-start gap-3">
                  <RadioGroupItem
                    value={address.id}
                    id={address.id}
                    className="mt-1"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <span className="font-medium">{address.label}</span>
                      {address.is_default && (
                        <Badge variant="secondary" className="text-xs">
                          <Star className="mr-1 h-3 w-3 fill-current" />
                          Utama
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground text-sm">
                      {address.recipient_name} • {address.phone}
                    </p>
                    <p className="mt-1 text-sm">
                      {address.address_line_1}
                      {address.address_line_2 && `, ${address.address_line_2}`}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {address.city}, {address.province} {address.postal_code}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </RadioGroup>
      )}
    </FormSection>
  );
}
