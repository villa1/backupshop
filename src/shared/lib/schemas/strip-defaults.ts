import "server-only";
import { z } from "zod";

/**
 * Recursively strip all `.default()` wrappers from a Zod schema.
 *
 * PURPOSE: Create a write-path schema where ALL fields become required.
 * This prevents Zod `.default()` from silently injecting values when
 * an admin sends a partial update — which would overwrite real DB data
 * with schema defaults.
 *
 * The READ path keeps the original schema (with defaults) for backward
 * compatibility with seed data and initial content setup.
 *
 * Handles: ZodDefault, ZodOptional, ZodNullable, ZodObject (recursive), ZodArray (recursive)
 * Blocks (fail-fast): ZodPipe (.transform/.pipe), ZodCatch (.catch())
 *
 * ⚠️ NOT YET HANDLED (add when needed):
 *   - ZodUnion / ZodDiscriminatedUnion
 *   These are not used in current CMS schemas. If added, extend this function.
 *
 * @example
 * const readSchema = z.object({ title: z.string().default("Untitled") });
 * readSchema.parse({})  // → { title: "Untitled" } ← silent fill
 *
 * const writeSchema = stripDefaults(readSchema);
 * writeSchema.parse({}) // → ❌ ZodError: title is required
 */
export function stripDefaults(schema: z.ZodTypeAny): z.ZodTypeAny {
    // Unwrap ZodDefault → make field required (strip the default value)
    if (schema instanceof z.ZodDefault) {
        return stripDefaults((schema as any)._def.innerType);
    }

    // Preserve ZodOptional but strip defaults from inner type
    if (schema instanceof z.ZodOptional) {
        return stripDefaults((schema as any)._def.innerType).optional();
    }

    // Preserve ZodNullable but strip defaults from inner type
    if (schema instanceof z.ZodNullable) {
        return stripDefaults((schema as any)._def.innerType).nullable();
    }

    // Recurse into ZodObject shape — every field gets stripped
    if (schema instanceof z.ZodObject) {
        const newShape: Record<string, z.ZodTypeAny> = {};
        for (const [key, val] of Object.entries(schema.shape)) {
            newShape[key] = stripDefaults(val as z.ZodTypeAny);
        }
        return z.object(newShape);
    }

    // Recurse into ZodArray element type
    if (schema instanceof z.ZodArray) {
        const elementSchema = (schema as any)._def.element;
        if (elementSchema) {
            return z.array(stripDefaults(elementSchema));
        }
        return schema;
    }

    // Fail-fast for ZodPipe (.transform/.pipe) — wraps inner types in ways
    // that can silently break write validation.
    if (schema instanceof z.ZodPipe) {
        throw new Error(
            "stripDefaults: ZodPipe (.transform/.pipe) is not supported in CMS write schemas. " +
            "Refactor the schema or extend stripDefaults to handle this type."
        );
    }

    // Fail-fast for ZodCatch (.catch()) — silently injects a fallback value
    // on parse failure. Same corruption class as .default() on write path.
    if (schema instanceof z.ZodCatch) {
        throw new Error(
            "stripDefaults: ZodCatch (.catch()) is not supported in CMS write schemas. " +
            "It silently replaces invalid input with a fallback value, bypassing validation."
        );
    }

    // All other types (string, number, boolean, enum, literal, etc.) — pass through
    return schema;
}
