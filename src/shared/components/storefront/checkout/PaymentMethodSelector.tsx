"use client";

import { Card } from "@/shared/ui/card";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import { Label } from "@/shared/ui/label";
import { CreditCard, Building2, Wallet } from "lucide-react";
import { FormSection } from "@/shared/components/semantic/FormSection";
import type { PaymentMethod } from "./types";

const getPaymentIcon = (type: PaymentMethod["type"]) => {
  switch (type) {
    case "bank_transfer":
      return <Building2 className="h-5 w-5 text-blue-500" />;
    case "e_wallet":
      return <Wallet className="h-5 w-5 text-emerald-500" />;
    case "credit_card":
      return <CreditCard className="h-5 w-5 text-purple-500" />;
    default:
      return <CreditCard className="h-5 w-5" />;
  }
};

const getPaymentTypeLabel = (type: PaymentMethod["type"]) => {
  switch (type) {
    case "bank_transfer":
      return "Transfer Bank";
    case "e_wallet":
      return "E-Wallet";
    case "credit_card":
      return "Kartu Kredit";
    case "cod":
      return "Bayar di Tempat";
    default:
      return type;
  }
};

interface PaymentMethodSelectorProps {
  methods: PaymentMethod[];
  selected: PaymentMethod | null;
  onSelect: (method: PaymentMethod) => void;
}

export function PaymentMethodSelector({ methods, selected, onSelect }: PaymentMethodSelectorProps) {
  // Group payment methods by type
  const groupedMethods = methods.reduce(
    (acc, method) => {
      if (!acc[method.type]) {
        acc[method.type] = [];
      }
      acc[method.type].push(method);
      return acc;
    },
    {} as Record<PaymentMethod["type"], PaymentMethod[]>
  );

  return (
    <FormSection
      title="Metode Pembayaran"
      icon={<CreditCard className="h-5 w-5" />}
    >

      <RadioGroup
        value={selected?.id || ""}
        onValueChange={(value) => {
          const method = methods.find((m) => m.id === value);
          if (method) onSelect(method);
        }}
      >
        {Object.entries(groupedMethods).map(([type, typeMethods]) => (
          <div key={type} className="space-y-2">
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              {getPaymentIcon(type as PaymentMethod["type"])}
              <span className="font-medium">
                {getPaymentTypeLabel(type as PaymentMethod["type"])}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 pl-7 sm:grid-cols-2">
              {typeMethods.map((method) => (
                <Card
                  key={method.id}
                  className={`hover:border-primary cursor-pointer p-3 transition-all ${selected?.id === method.id
                    ? "border-primary bg-primary/5 ring-primary ring-1"
                    : ""
                    }`}
                  onClick={() => onSelect(method)}
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value={method.id} id={method.id} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{method.icon}</span>
                        <Label htmlFor={method.id} className="cursor-pointer truncate font-medium">
                          {method.name}
                        </Label>
                      </div>
                      <p className="text-muted-foreground truncate text-xs">{method.description}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </RadioGroup>

      {/* Development-only payment notice */}
      {process.env.NODE_ENV === "development" && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
          <p className="text-sm text-amber-700">
            <strong>Mode Development:</strong> Pembayaran menggunakan mock gateway. Tidak ada
            transaksi nyata yang akan diproses.
          </p>
        </div>
      )}
    </FormSection>
  );
}
