"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

type ProjectPhoto = {
  slug: string;
  image: string;
  imageAlt: string;
  title: string;
  category: string;
  location: string;
  scale: string;
};

type PortfolioProjectsProps = {
  projects: ProjectPhoto[];
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 30,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: "easeOut" as const,
    },
  },
};

export default function PortfolioProjects({ projects }: PortfolioProjectsProps) {
  return (
    <section className="mb-12 md:mb-16">
      <motion.div
        className="mb-6 flex items-center justify-between md:mb-8"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <p className="text-accent mb-1 text-[10px] font-bold tracking-[0.15em] uppercase md:text-xs">
            Galeri Proyek
          </p>
          <h2 className="text-foreground font-serif text-xl sm:text-2xl md:text-3xl">
            Proyek & Koleksi Terbaru
          </h2>
        </div>
      </motion.div>

      {/* Responsive bento grid with stagger animation */}
      <motion.div
        className="grid auto-rows-[180px] grid-cols-1 gap-3 sm:auto-rows-[200px] sm:grid-cols-2 md:gap-4 lg:auto-rows-[220px] lg:grid-cols-3"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
      >
        {projects.map((project, i) => (
          <motion.div
            key={project.slug}
            variants={cardVariants}
            className={`${
              i === 0 ? "sm:col-span-2 sm:row-span-2" : i === 3 ? "lg:col-span-2" : ""
            }`}
          >
            <Link
              href={`/portfolio/${project.slug}`}
              className="group relative block h-full overflow-hidden rounded-2xl shadow-sm transition-all duration-300 hover:shadow-xl md:rounded-3xl"
            >
              <Image
                src={project.image}
                alt={project.imageAlt}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />

              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-90 transition-opacity group-hover:opacity-100" />

              {/* Content */}
              <div className="absolute inset-0 flex flex-col justify-end p-4 md:p-6">
                <span className="bg-accent/90 text-accent-foreground mb-2 self-start rounded-full px-2.5 py-1 text-[9px] font-bold tracking-[0.1em] uppercase md:mb-3 md:text-[10px]">
                  {project.category}
                </span>
                <h3 className="group-hover:text-accent mb-1.5 line-clamp-2 font-serif text-base leading-tight text-white transition-colors sm:text-lg md:mb-2 md:text-xl lg:text-2xl">
                  {project.title}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-[10px] text-white/70 md:gap-4 md:text-xs">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs md:text-sm">
                      location_on
                    </span>
                    {project.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs md:text-sm">forest</span>
                    {project.scale}
                  </span>
                </div>
              </div>

              {/* Hover arrow indicator */}
              <div className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 md:top-4 md:right-4 md:h-10 md:w-10">
                <span className="material-symbols-outlined text-sm text-white md:text-base">
                  arrow_outward
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
