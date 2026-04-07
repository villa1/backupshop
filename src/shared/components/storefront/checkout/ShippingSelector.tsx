"use client";

import { Card } from "@/shared/ui/card";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import { Label } from "@/shared/ui/label";
import { Badge } from "@/shared/ui/badge";
import { Truck, Clock, Zap } from "lucide-react";
import { FormSection } from "@/shared/components/semantic/FormSection";
import type { ShippingOption } from "./types";
import { formatPrice } from "@/shared/lib/utils/format";

const getShippingIcon = (id: string) => {
  switch (id) {
    case "express":
      return <Zap className="h-5 w-5 text-amber-500" />;
    case "same_day":
      return <Clock className="h-5 w-5 text-emerald-500" />;
    default:
      return <Truck className="text-primary h-5 w-5" />;
  }
};

interface ShippingSelectorProps {
  options: ShippingOption[];
  selected: ShippingOption | null;
  onSelect: (option: ShippingOption) => void;
}

export function ShippingSelector({ options, selected, onSelect }: ShippingSelectorProps) {
  return (
    <FormSection
      title="Metode Pengiriman"
      icon={<Truck className="h-5 w-5" />}
      className="space-y-3"
    >

      <RadioGroup
        value={selected?.id || ""}
        onValueChange={(value) => {
          const option = options.find((o) => o.id === value);
          if (option) onSelect(option);
        }}
      >
        <div className="space-y-3">
          {options.map((option) => (
            <Card
              key={option.id}
              className={`hover:border-primary cursor-pointer p-4 transition-all ${selected?.id === option.id ? "border-primary bg-primary/5 ring-primary ring-1" : ""
                }`}
              onClick={() => onSelect(option)}
            >
              <div className="flex items-start gap-3">
                <RadioGroupItem value={option.id} id={option.id} className="mt-1" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getShippingIcon(option.id)}
                      <Label htmlFor={option.id} className="cursor-pointer font-medium">
                        {option.name}
                      </Label>
                    </div>
                    <span className="font-semibold">IDR {formatPrice(option.price)}</span>
                  </div>
                  <p className="text-muted-foreground mt-1 text-sm">{option.description}</p>
                  <Badge variant="secondary" className="mt-2 text-xs">
                    {option.estimatedDays}
                  </Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </RadioGroup>
    </FormSection>
  );
}
