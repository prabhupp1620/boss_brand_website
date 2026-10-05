"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { SlidersHorizontal } from "lucide-react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";
import { BRAND_FILL, Garment } from "@/components/product/garment";

const ALL = "All";

/** The six fields spec §23 asks each project to carry. */
const FIELDS = [
  { key: "requirement", label: "Requirement" },
  { key: "products", label: "Products" },
  { key: "quantity", label: "Quantity" },
  { key: "customization", label: "Customization" },
  { key: "result", label: "Result" },
] as const;

export function ProjectGrid({
  projects,
  sectors,
  arePlaceholder,
}: {
  projects: Project[];
  sectors: string[];
  /** True while the entries are bracketed placeholders, not real work. */
  arePlaceholder: boolean;
}) {
  const [sector, setSector] = useState<string>(ALL);

  const filters = useMemo(
    () => [
      { name: ALL, count: projects.length },
      ...sectors
        .map((s) => ({
          name: s,
          count: projects.filter((p) => p.sector === s).length,
        }))
        .filter((f) => f.count > 0),
    ],
    [projects, sectors],
  );

  const visible =
    sector === ALL ? projects : projects.filter((p) => p.sector === sector);

  return (
    <div>
      {/* Filters — spec §23 names this exact set */}
      <div className="flex items-center gap-3 border-b border-line pb-6">
        <SlidersHorizontal
          className="hidden size-4 shrink-0 text-muted sm:block"
          strokeWidth={1.9}
        />
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
          {filters.map((f) => (
            <button
              key={f.name}
              type="button"
              onClick={() => setSector(f.name)}
              aria-pressed={sector === f.name}
              className={cn(
                "shrink-0 rounded-sm border px-3.5 py-2 text-[0.8125rem] font-medium whitespace-nowrap transition-all duration-300",
                sector === f.name
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-line text-muted hover:border-line-strong hover:text-foreground",
              )}
            >
              {f.name}
              <span className="ml-1.5 font-mono text-[0.6875rem] opacity-70">
                {f.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {visible.map((project, i) => (
          <motion.article
            key={`${sector}-${project.id}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.45,
              delay: Math.min(i, 6) * 0.05,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="h-full"
          >
            <div className="card-surface flex h-full flex-col">
            <div className="flex items-start gap-5 border-b border-line p-6">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-md bg-surface">
                <div aria-hidden className="absolute inset-0 bg-grid opacity-60" />
                <div className="relative flex size-full items-center justify-center p-2">
                  <Garment type={project.garment} colour={BRAND_FILL} />
                </div>
              </div>

              <div className="min-w-0">
                <span className="inline-block rounded-sm bg-foreground/[0.05] px-2 py-0.5 font-mono text-[0.625rem] tracking-wider text-muted uppercase">
                  {project.sector}
                </span>
                <h3
                  className={cn(
                    "mt-2 text-xl",
                    /* Placeholder values render muted so a bracketed field is
                       never mistaken for a published client name. */
                    arePlaceholder && "text-muted/70",
                  )}
                >
                  {project.client}
                </h3>
              </div>
            </div>

            <dl className="divide-y divide-line">
              {FIELDS.map((f) => (
                <div
                  key={f.key}
                  className="grid gap-1 px-6 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4"
                >
                  <dt className="font-mono text-[0.6875rem] tracking-wider text-muted uppercase sm:pt-0.5">
                    {f.label}
                  </dt>
                  <dd
                    className={cn(
                      "text-[0.9375rem]",
                      arePlaceholder
                        ? "text-muted/70 italic"
                        : "text-foreground/85",
                    )}
                  >
                    {project[f.key]}
                  </dd>
                </div>
              ))}
            </dl>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
