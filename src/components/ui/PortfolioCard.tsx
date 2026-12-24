"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { FiExternalLink } from "react-icons/fi";
import { FaGithub } from "react-icons/fa6";
import type { PortfolioStatus } from "@/types/PortfolioStatus";

const MAX_TAGS = 5;
const PLACEHOLDER_IMAGE = "noimg-hiidev";

type PortfolioCardProps = {
  title: string;
  period?: string;
  url?: string;
  githubUrl?: string;
  imageUrl?: string;
  description: string;
  techStackTag?: string[];
  status?: PortfolioStatus;
  variant?: "default" | "featured";
};

export const PortfolioCard: React.FC<PortfolioCardProps> = ({
  title,
  period,
  url,
  githubUrl,
  imageUrl,
  description,
  techStackTag,
  status,
  variant = "default",
}) => {
  const featured = variant === "featured";

  const [expanded, setExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);
  const descriptionRef = useRef<HTMLParagraphElement>(null);

  // 省略されているときだけ「もっと見る」を出す（画面幅の変化にも追従）
  useEffect(() => {
    const el = descriptionRef.current;
    if (!el || expanded) return;
    const check = () => setIsClamped(el.scrollHeight > el.clientHeight + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [description, expanded, featured]);
  const statusKey: PortfolioStatus = status || "paused";

  const statusInfo = {
    ongoing: {
      label: "開発中",
      badge: "bg-amber-50 text-amber-700 border border-amber-200",
    },
    operating: {
      label: "運営中",
      badge: "bg-sky-50 text-sky-700 border border-sky-200",
    },
    completed: {
      label: "公開中",
      badge: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    },
    paused: {
      label: "非公開",
      badge: "bg-stone-100 text-stone-600 border border-stone-300",
    },
  }[statusKey];

  const hasImage = !!imageUrl && !imageUrl.includes(PLACEHOLDER_IMAGE);
  const visibleTags =
    featured || expanded
      ? (techStackTag ?? [])
      : (techStackTag?.slice(0, MAX_TAGS) ?? []);
  const hiddenTagCount = (techStackTag?.length ?? 0) - visibleTags.length;

  return (
    <article
      className={`
        group relative flex h-full flex-col
        rounded-2xl border border-stone-200 bg-white p-4
        transition-all duration-300
        hover:-translate-y-1 hover:shadow-lg
        ${featured ? "md:flex-row md:gap-6 md:p-6 shadow-md" : ""}
      `}
    >
      {/* image */}
      {hasImage ? (
        <div
          className={`overflow-hidden rounded-xl ${
            featured ? "md:w-2/5 md:shrink-0" : ""
          }`}
        >
          <Image
            src={imageUrl!}
            alt={title}
            width={600}
            height={240}
            quality={90}
            className={`
              w-full object-cover ${featured ? "h-48 md:h-full" : "h-40"}
              transition-transform duration-300
              group-hover:scale-105
            `}
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className={`flex w-full items-center justify-center rounded-xl bg-stone-200 text-5xl font-bold text-stone-400 select-none ${
            featured ? "h-48 md:h-auto md:w-2/5 md:shrink-0" : "h-40"
          }`}
        >
          {title.trim().charAt(0).toUpperCase()}
        </div>
      )}

      <div
        className={`flex min-w-0 flex-1 flex-col ${featured ? "mt-4 md:mt-0" : "mt-4"}`}
      >
        {/* header */}
        <div className="flex items-start justify-between gap-2">
          <h3
            className={`flex items-center gap-1.5 font-semibold text-stone-800 ${
              featured ? "text-xl" : "text-lg"
            }`}
          >
            {title}
            {url && (
              <FiExternalLink
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-stone-400 transition-colors group-hover:text-stone-700"
              />
            )}
          </h3>

          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${statusInfo.badge}`}
          >
            {statusInfo.label}
          </span>
        </div>

        {/* period */}
        {period && (
          <p className="mt-1 text-xs text-stone-400">開発期間：{period}</p>
        )}

        {/* description */}
        <p
          ref={descriptionRef}
          className={`mt-3 text-sm leading-relaxed text-stone-600 ${
            expanded ? "" : featured ? "line-clamp-6" : "line-clamp-3"
          }`}
        >
          {description}
        </p>
        {(isClamped || expanded) && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
            className="relative z-10 mt-1 self-start text-xs text-sky-600 underline underline-offset-2 hover:text-sky-800"
          >
            {expanded ? "閉じる" : "もっと見る"}
          </button>
        )}

        <div className="mt-auto pt-4">
          {/* tech stack */}
          {visibleTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {visibleTags.map((tag) => (
                <span
                  key={tag}
                  className="
                rounded-full border border-stone-300
                bg-stone-100 px-2 py-0.5
                text-xs text-stone-600
              "
                >
                  {tag}
                </span>
              ))}
              {hiddenTagCount > 0 && (
                <span className="rounded-full px-1 py-0.5 text-xs text-stone-400">
                  +{hiddenTagCount}
                </span>
              )}
            </div>
          )}

          {/* github */}
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${title} のGitHubリポジトリを開く`}
              className={`relative z-10 inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-800 ${
                visibleTags.length > 0 ? "mt-3" : ""
              }`}
            >
              <FaGithub aria-hidden="true" className="h-4 w-4" />
              GitHub
            </a>
          )}
        </div>
      </div>

      {/* link underline */}
      {url && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="
            absolute inset-0 rounded-2xl
            focus:outline-none
          "
          aria-label={`${title} を開く`}
        />
      )}
    </article>
  );
};
