import "server-only";
import { prisma } from "@/shared/lib/prisma";
import { readdir, stat, rename, mkdir, unlink } from "fs/promises";
import path from "path";

// ══════════════════════════════════════════════════════════════
// Image Orphan Cleanup — Phase 6.2 (Issue 2)
// ══════════════════════════════════════════════════════════════
//
// PURPOSE: Detect and safely remove orphaned article images
// from the filesystem that are no longer referenced by any
// article in the database.
//
// PREREQUISITES:
//   Phase 6.1 normalization guarantees clean, deterministic
//   <img src="/uploads/articles/..."> paths in DB content.
//
// SAFETY DESIGN:
//   1. Only process local /uploads/articles/ paths
//   2. Skip external URLs and data: URIs
//   3. Age gate: only files older than 24 hours
//   4. Batch limit: max files per run (configurable)
//   5. Safe delete: move to _trash/ instead of hard delete
//   6. Dry-run mode: preview without mutations
//   7. Separate hard-delete for _trash/ (files older than 7 days)
//
// PIPELINE:
//   DB → extract all referenced paths → filesystem scan →
//   diff → age check → safe move to _trash/
//
// ══════════════════════════════════════════════════════════════

// ── Constants ──

const ARTICLES_DIR = path.join(process.cwd(), "public", "uploads", "articles");
const TRASH_DIR = path.join(ARTICLES_DIR, "_trash");

/** Minimum age (ms) before a file is eligible for cleanup */
const MIN_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

/** Max number of files to process per cron run (safety valve) */
const DEFAULT_BATCH_LIMIT = 50;

/** Minimum age (ms) for files in _trash before hard delete */
const TRASH_RETENTION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// ══════════════════════════════════════════════════════════════
// Step 1: Extract all image paths referenced from DB
// ══════════════════════════════════════════════════════════════

/**
 * Extracts all unique /uploads/articles/ image paths that are
 * actively referenced in the database by any article.
 *
 * Sources:
 *   - article.content (HTML <img src="...">)
 *   - article.heroImage (cover image path)
 *
 * Returns a Set of filenames (not full paths) for O(1) lookup.
 */
async function extractReferencedImageFilenames(): Promise<Set<string>> {
    const articles = await prisma.article.findMany({
        select: {
            content: true,
            heroImage: true,
        },
    });

    const filenames = new Set<string>();

    for (const article of articles) {
        // ── Extract from HTML content ──
        if (article.content) {
            const srcMatches = article.content.matchAll(
                /<img\b[^>]*\bsrc\s*=\s*"([^"]*?)"/gi,
            );
            for (const match of srcMatches) {
                const src = match[1]?.trim();
                if (!src) continue;

                // Only process local /uploads/articles/ paths
                if (!src.startsWith("/uploads/articles/")) continue;

                // Skip blob: or data: URIs that might have slipped through
                if (src.includes("blob:") || src.includes("data:")) continue;

                // Extract filename from path
                const filename = path.basename(src);
                if (filename && filename !== "_trash") {
                    filenames.add(filename);
                }
            }
        }

        // ── Extract heroImage ──
        if (article.heroImage) {
            const heroSrc = article.heroImage.trim();
            if (heroSrc.startsWith("/uploads/articles/")) {
                const filename = path.basename(heroSrc);
                if (filename && filename !== "_trash") {
                    filenames.add(filename);
                }
            }
        }
    }

    return filenames;
}

// ══════════════════════════════════════════════════════════════
// Step 2: Scan filesystem for actual files
// ══════════════════════════════════════════════════════════════

/**
 * Reads the /uploads/articles/ directory and returns all image
 * files with their metadata (name, age).
 *
 * Skips:
 *   - _trash/ subdirectory
 *   - Non-file entries (directories)
 */
async function scanArticleImageFiles(): Promise<
    Array<{ filename: string; filepath: string; ageMs: number }>
> {
    const results: Array<{ filename: string; filepath: string; ageMs: number }> = [];

    let entries: string[];
    try {
        entries = await readdir(ARTICLES_DIR);
    } catch {
        // Directory doesn't exist yet — no files to clean
        return results;
    }

    const now = Date.now();

    for (const entry of entries) {
        // Skip _trash directory
        if (entry === "_trash") continue;

        const filepath = path.join(ARTICLES_DIR, entry);

        try {
            const fileStat = await stat(filepath);
            // Only process files (skip directories)
            if (!fileStat.isFile()) continue;

            const ageMs = now - fileStat.mtimeMs;
            results.push({ filename: entry, filepath, ageMs });
        } catch {
            // File disappeared between readdir and stat — skip silently
            continue;
        }
    }

    return results;
}

// ══════════════════════════════════════════════════════════════
// Step 3: Identify orphans and perform safe delete
// ══════════════════════════════════════════════════════════════

export interface CleanupResult {
    mode: "dry-run" | "live";
    totalFilesScanned: number;
    totalReferencedInDb: number;
    orphansDetected: number;
    orphansProcessed: number;
    orphansSkippedTooNew: number;
    orphansSkippedBatchLimit: number;
    processedFiles: string[];
    trashPurged: number;
    errors: string[];
}

/**
 * Main cleanup function — identifies orphaned article images
 * and moves them to _trash/ for safe recovery.
 *
 * @param dryRun — If true, only report what would be deleted (no mutations)
 * @param batchLimit — Max files to process per run
 */
export async function cleanupOrphanArticleImages(
    dryRun = false,
    batchLimit = DEFAULT_BATCH_LIMIT,
): Promise<CleanupResult> {
    const result: CleanupResult = {
        mode: dryRun ? "dry-run" : "live",
        totalFilesScanned: 0,
        totalReferencedInDb: 0,
        orphansDetected: 0,
        orphansProcessed: 0,
        orphansSkippedTooNew: 0,
        orphansSkippedBatchLimit: 0,
        processedFiles: [],
        trashPurged: 0,
        errors: [],
    };

    try {
        // Step 1: Get all referenced filenames from DB
        const referenced = await extractReferencedImageFilenames();
        result.totalReferencedInDb = referenced.size;

        // Step 2: Scan filesystem
        const files = await scanArticleImageFiles();
        result.totalFilesScanned = files.length;

        // Step 3: Identify orphans (on filesystem but NOT in DB)
        const orphans = files.filter((f) => !referenced.has(f.filename));
        result.orphansDetected = orphans.length;

        // Step 4: Process orphans (with safety constraints)
        if (!dryRun && orphans.length > 0) {
            await mkdir(TRASH_DIR, { recursive: true });
        }

        let processedCount = 0;

        for (const orphan of orphans) {
            // Safety: batch limit
            if (processedCount >= batchLimit) {
                result.orphansSkippedBatchLimit += 1;
                continue;
            }

            // Safety: age gate — only delete files older than 24h
            if (orphan.ageMs < MIN_AGE_MS) {
                result.orphansSkippedTooNew += 1;
                continue;
            }

            if (!dryRun) {
                try {
                    // Safe delete: move to _trash/ instead of hard unlink
                    const trashDest = path.join(TRASH_DIR, orphan.filename);
                    await rename(orphan.filepath, trashDest);
                    result.processedFiles.push(orphan.filename);
                    processedCount++;
                } catch (err) {
                    const msg = err instanceof Error ? err.message : String(err);
                    result.errors.push(`Failed to trash ${orphan.filename}: ${msg}`);
                }
            } else {
                // Dry-run: just record what would be processed
                result.processedFiles.push(orphan.filename);
                processedCount++;
            }
        }

        result.orphansProcessed = processedCount;

        // Step 5: Purge old trash (files in _trash/ older than retention period)
        if (!dryRun) {
            result.trashPurged = await purgeOldTrash();
        }
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        result.errors.push(`Cleanup failed: ${msg}`);
    }

    return result;
}

// ══════════════════════════════════════════════════════════════
// Step 4: Purge old trash (hard delete after retention period)
// ══════════════════════════════════════════════════════════════

/**
 * Hard-deletes files from _trash/ that are older than the
 * retention period (7 days).
 *
 * This is the final safety layer — files sit in _trash/ long
 * enough for any bug to be discovered and files recovered.
 */
async function purgeOldTrash(): Promise<number> {
    let entries: string[];
    try {
        entries = await readdir(TRASH_DIR);
    } catch {
        // _trash doesn't exist — nothing to purge
        return 0;
    }

    const now = Date.now();
    let purged = 0;

    for (const entry of entries) {
        const filepath = path.join(TRASH_DIR, entry);

        try {
            const fileStat = await stat(filepath);
            if (!fileStat.isFile()) continue;

            const ageMs = now - fileStat.mtimeMs;
            if (ageMs >= TRASH_RETENTION_MS) {
                await unlink(filepath);
                purged++;
            }
        } catch {
            // File disappeared or permission issue — skip
            continue;
        }
    }

    return purged;
}
