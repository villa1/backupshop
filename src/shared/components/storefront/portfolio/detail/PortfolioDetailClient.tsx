"use client";

/**
 * PortfolioDetailClient — Client Component
 *
 * Contains ENTIRE render logic for Portfolio Detail page.
 * This page is too deeply embedded with framer-motion to split further.
 * Server Component only handles data lookup + metadata.
 *
 * Removed: useParams(), redirect(), getPortfolioDetail/getRelatedProjects calls.
 * Accepts: { project, relatedProjects } as serialized props from Server.
 */

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useState, useCallback } from "react";
import type { DeliveryStage } from "@/shared/lib/data/types/portfolio";
import ProjectGallery from "./ProjectGallery";
import { Portal } from "@/shared/ui/portal";
import { useOverlay } from "@/shared/hooks/use-overlay";

function StageLightbox({ src, onClose }: { src: string; onClose: () => void }) {
  const stableClose = useCallback(() => onClose(), [onClose]);
  useOverlay(true, stableClose);

  return (
    <Portal>
      <div
        className="fixed top-0 left-0 z-[100] flex w-screen cursor-pointer items-center justify-center bg-black/90 p-4"
        style={{ height: "100dvh" }}
        onClick={onClose}
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-10 text-white/70 transition-colors hover:text-white"
        >
          <span className="material-symbols-outlined text-3xl">close</span>
        </button>
        <img
          src={(src as any)?.src || src}
          alt="Full view"
          className="max-h-[85dvh] max-w-full rounded-lg object-contain"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </Portal>
  );
}

function DeliveryTimeline({ stages }: { stages: DeliveryStage[] }) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <section>
      <h2 className="text-foreground mb-6 font-serif text-xl md:text-2xl">
        <span className="material-symbols-outlined text-primary mr-2 align-middle">route</span>
        Tahapan Pengiriman
      </h2>

      <div className="relative">
        {/* Timeline line */}
        <div className="bg-border absolute top-0 bottom-0 left-5 hidden w-0.5 sm:block md:left-8" />

        <div className="space-y-6 md:space-y-8">
          {stages.map((stage, i) => (
            <motion.div
              key={stage.step}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative"
            >
              {/* Timeline dot */}
              <div className="bg-primary text-primary-foreground absolute left-0 z-10 hidden h-10 w-10 items-center justify-center rounded-full sm:flex md:left-3 md:h-10 md:w-10">
                <span className="material-symbols-outlined text-lg">{stage.icon}</span>
              </div>

              {/* Content card */}
              <div className="bg-muted/50 border-border rounded-2xl border p-4 sm:ml-16 md:ml-20 md:p-6">
                <div className="mb-2 flex items-center gap-2">
                  <span className="bg-primary text-primary-foreground flex h-8 w-8 items-center justify-center rounded-full sm:hidden">
                    <span className="material-symbols-outlined text-sm">{stage.icon}</span>
                  </span>
                  <span className="text-primary text-xs font-bold tracking-wider uppercase">
                    Step {stage.step}
                  </span>
                </div>
                <h3 className="text-foreground mb-2 text-lg font-semibold">{stage.label}</h3>
                <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
                  {stage.description}
                </p>

                {/* Stage images */}
                {stage.images.length > 0 && (
                  <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
                    {stage.images.map((img) => (
                      <button
                        key={img.id}
                        onClick={() => setSelectedImage(img.src)}
                        className="group relative h-24 w-32 flex-shrink-0 cursor-pointer overflow-hidden rounded-xl md:h-28 md:w-40"
                      >
                        <Image
                          src={img.src}
                          alt={img.alt}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                          sizes="160px"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/20">
                          <span className="material-symbols-outlined text-xl text-white opacity-0 transition-opacity group-hover:opacity-100">
                            zoom_in
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {selectedImage && (
        <StageLightbox src={selectedImage} onClose={() => setSelectedImage(null)} />
      )}
    </section>
  );
}

interface PortfolioDetailClientProps {
  project: any;
  relatedProjects: any[];
}

export default function PortfolioDetailClient({
  project,
  relatedProjects,
}: PortfolioDetailClientProps) {
  const resolvedRelated = relatedProjects.map((p) => ({
    ...p,
    heroImage: (p.heroImage as any)?.src || p.heroImage,
  }));

  const hasDeliveryStages = project.deliveryStages && project.deliveryStages.length > 0;

  return (
    <div className="min-h-screen pb-16">
      {/* Hero Section */}
      <section className="relative h-[50vh] overflow-hidden md:h-[60vh] lg:h-[70vh]">
        <Image
          src={project.heroImage}
          alt={project.title}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

        {/* Back button */}
        <Link
          href="/portfolio"
          className="absolute top-6 left-6 z-10 flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-white/90 backdrop-blur-sm transition-colors hover:bg-white/20"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          <span className="text-sm font-medium">Kembali</span>
        </Link>

        {/* Hero Content */}
        <div className="absolute right-0 bottom-0 left-0 p-6 md:p-12 lg:p-16">
          <div className="container-page">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="bg-accent/90 text-accent-foreground mb-4 inline-block rounded-full px-3 py-1 text-xs font-bold tracking-wider uppercase">
                {project.category}
              </span>
              <h1 className="max-w-3xl font-serif text-2xl leading-tight text-white sm:text-3xl md:text-4xl lg:text-5xl">
                {project.title}
              </h1>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container-page py-8 md:py-12 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-3 lg:gap-12">
          {/* Left: Content */}
          <div className="space-y-8 md:space-y-12 lg:col-span-2">
            {/* Description */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-foreground mb-4 font-serif text-xl md:text-2xl">
                Tentang Proyek
              </h2>
              <p className="text-muted-foreground leading-relaxed">{project.description}</p>
            </motion.section>

            {/* Challenge, Solution, Result */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="grid gap-6 sm:grid-cols-3"
            >
              <div className="bg-muted/50 border-border rounded-2xl border p-5">
                <div className="mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-accent">warning</span>
                  <h3 className="text-foreground font-semibold">Tantangan</h3>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">{project.challenge}</p>
              </div>
              <div className="bg-muted/50 border-border rounded-2xl border p-5">
                <div className="mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">lightbulb</span>
                  <h3 className="text-foreground font-semibold">Solusi</h3>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">{project.solution}</p>
              </div>
              <div className="bg-muted/50 border-border rounded-2xl border p-5">
                <div className="mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">check_circle</span>
                  <h3 className="text-foreground font-semibold">Hasil</h3>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">{project.result}</p>
              </div>
            </motion.section>

            {/* Tags */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="flex flex-wrap gap-2"
            >
              {project.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="bg-muted text-muted-foreground rounded-full px-3 py-1.5 text-xs font-medium"
                >
                  {tag}
                </span>
              ))}
            </motion.div>

            {/* Delivery Timeline (if applicable) */}
            {hasDeliveryStages && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <DeliveryTimeline stages={project.deliveryStages!} />
              </motion.div>
            )}

            {/* Gallery */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: hasDeliveryStages ? 0.5 : 0.4 }}
            >
              <ProjectGallery images={project.gallery} />
            </motion.div>
          </div>

          {/* Right: Specs Sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="h-fit lg:sticky lg:top-24"
          >
            <div className="bg-card border-border rounded-2xl border p-6 shadow-sm">
              <h3 className="text-foreground mb-6 font-serif text-lg">Detail Proyek</h3>
              <dl className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-muted-foreground text-xl">
                    business
                  </span>
                  <div>
                    <dt className="text-muted-foreground text-xs tracking-wider uppercase">
                      Klien
                    </dt>
                    <dd className="text-foreground font-medium">{project.specs.client}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-muted-foreground text-xl">
                    location_on
                  </span>
                  <div>
                    <dt className="text-muted-foreground text-xs tracking-wider uppercase">
                      Lokasi
                    </dt>
                    <dd className="text-foreground font-medium">{project.specs.location}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-muted-foreground text-xl">
                    forest
                  </span>
                  <div>
                    <dt className="text-muted-foreground text-xs tracking-wider uppercase">
                      Skala
                    </dt>
                    <dd className="text-foreground font-medium">{project.specs.scale}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-muted-foreground text-xl">
                    schedule
                  </span>
                  <div>
                    <dt className="text-muted-foreground text-xs tracking-wider uppercase">
                      Durasi
                    </dt>
                    <dd className="text-foreground font-medium">{project.specs.duration}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-muted-foreground text-xl">
                    event
                  </span>
                  <div>
                    <dt className="text-muted-foreground text-xs tracking-wider uppercase">
                      Selesai
                    </dt>
                    <dd className="text-foreground font-medium">{project.specs.completedAt}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-muted-foreground text-xl">
                    potted_plant
                  </span>
                  <div>
                    <dt className="text-muted-foreground text-xs tracking-wider uppercase">
                      Varietas
                    </dt>
                    <dd className="text-foreground font-medium">{project.specs.plantCount}</dd>
                  </div>
                </div>
              </dl>

              {/* CTA */}
              <div className="border-border mt-8 border-t pt-6">
                <p className="text-muted-foreground mb-4 text-sm">Tertarik dengan proyek serupa?</p>
                <a
                  href="https://wa.me/6281234567890"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 flex w-full items-center justify-center gap-2 rounded-xl py-3 font-medium transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">chat</span>
                  Konsultasi Gratis
                </a>
              </div>
            </div>
          </motion.aside>
        </div>

        {/* Related Projects */}
        {resolvedRelated.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-16 md:mt-24"
          >
            <h2 className="text-foreground mb-6 font-serif text-xl md:text-2xl">Proyek Lainnya</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {resolvedRelated.map((related) => (
                <Link
                  key={related.slug}
                  href={`/portfolio/${related.slug}`}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl"
                >
                  <Image
                    src={related.heroImage}
                    alt={related.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute right-0 bottom-0 left-0 p-4">
                    <span className="bg-accent/90 text-accent-foreground mb-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase">
                      {related.category}
                    </span>
                    <h3 className="group-hover:text-accent line-clamp-2 font-serif text-lg text-white transition-colors">
                      {related.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}
