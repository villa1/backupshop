import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

/**
 * FormSection — Semantic `<fieldset>` + `<legend>` wrapper.
 *
 * GOVERNANCE: This is the ONLY sanctioned way to create grouped form
 * controls (radio groups, checkbox groups, related input clusters).
 * Using bare `<div>` or `<fieldset>` for form groups is banned.
 * See ARCHITECTURE.md → Semantic HTML Governance.
 *
 * @example Basic usage
 * <FormSection title="Metode Pengiriman" icon={<Truck />}>
 *   <RadioGroup>...</RadioGroup>
 * </FormSection>
 *
 * @example With action button
 * <FormSection title="Alamat Pengiriman" icon={<MapPin />} action={<Button>Tambah</Button>}>
 *   <RadioGroup>...</RadioGroup>
 * </FormSection>
 */

interface FormSectionProps {
    /** Group label — becomes <legend> (announced by screen readers) */
    title: string;
    /** Optional icon (rendered before title text) */
    icon?: ReactNode;
    /** Optional action element (rendered opposite the legend, e.g. "Add" button) */
    action?: ReactNode;
    /** Content (radio groups, inputs, etc.) */
    children: ReactNode;
    /** Additional className for the fieldset */
    className?: string;
    /** Additional className for the legend */
    legendClassName?: string;
}

export function FormSection({
    title,
    icon,
    action,
    children,
    className,
    legendClassName,
}: FormSectionProps) {
    if (process.env.NODE_ENV === "development" && (!title || title.trim() === "")) {
        console.error("FormSection: `title` prop must be a non-empty string. Empty legends break screen reader announcements.");
    }

    const legend = (
        <legend className={cn("flex items-center gap-2 font-semibold", legendClassName)}>
            {icon}
            {title}
        </legend>
    );

    return (
        <fieldset className={cn("space-y-4", className)}>
            {action ? (
                <div className="flex items-center justify-between">
                    {legend}
                    {action}
                </div>
            ) : (
                legend
            )}
            {children}
        </fieldset>
    );
}
