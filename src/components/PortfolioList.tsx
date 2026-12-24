"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PortfolioCard } from "@/components/ui/PortfolioCard";
import type { PortfolioData, PortfolioStatus } from "@/types/PortfolioStatus";

type StatusFilter = "all" | PortfolioStatus;

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "operating", label: "運営中" },
  { value: "completed", label: "公開中" },
  { value: "ongoing", label: "開発中" },
  { value: "paused", label: "非公開" },
];

const MAX_TAG_FILTERS = 8;

// status 未指定のデータは、カード側と同じく "paused" として扱う
const getStatus = (item: PortfolioData): PortfolioStatus =>
  item.status ?? "paused";

const chipBase =
  "rounded-full border px-3 py-1 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500";
const chipActive = "border-stone-700 bg-stone-700 text-white";
const chipInactive =
  "border-stone-300 bg-white text-stone-600 hover:bg-stone-100";

// 注目セクション内の表示順：運営中 → 開発中 → 公開中
const FEATURED_ORDER: PortfolioStatus[] = ["operating", "ongoing", "completed"];

const toCardProps = (p: PortfolioData) => ({
  title: p.title,
  period: p.period,
  url: p.url,
  githubUrl: p.githubUrl,
  imageUrl: p.imageUrl,
  description: p.description,
  techStackTag: p.techStackTag,
  status: p.status,
});

export default function PortfolioList({ items }: { items: PortfolioData[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawStatus = searchParams.get("status");
  const status: StatusFilter = STATUS_TABS.some((t) => t.value === rawStatus)
    ? (rawStatus as StatusFilter)
    : "all";

  const rawTag = searchParams.get("tag");
  const tag =
    rawTag && items.some((i) => i.techStackTag?.includes(rawTag))
      ? rawTag
      : null;

  // 絞り込み状態を URL（?status=...&tag=...）に反映する
  const updateFilter = (nextStatus: StatusFilter, nextTag: string | null) => {
    const params = new URLSearchParams();
    if (nextStatus !== "all") params.set("status", nextStatus);
    if (nextTag) params.set("tag", nextTag);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: items.length,
      ongoing: 0,
      operating: 0,
      completed: 0,
      paused: 0,
    };
    items.forEach((item) => {
      counts[getStatus(item)] += 1;
    });
    return counts;
  }, [items]);

  // 件数の多い順に上位のタグだけを絞り込み候補にする
  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach((item) =>
      item.techStackTag?.forEach((t) =>
        counts.set(t, (counts.get(t) ?? 0) + 1),
      ),
    );
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, MAX_TAG_FILTERS)
      .map(([name]) => name);
  }, [items]);

  // URL で指定されたタグが上位に無くても、選択中として表示する
  const tagChips = tag && !topTags.includes(tag) ? [...topTags, tag] : topTags;

  const filtered = items.filter(
    (item) =>
      (status === "all" || getStatus(item) === status) &&
      (tag === null || item.techStackTag?.includes(tag)),
  );

  // 開発中・公開中を「注目」、それ以外を「過去の作品」として分ける
  const featuredItems = filtered
    .filter((i) => getStatus(i) !== "paused")
    .sort(
      (a, b) =>
        FEATURED_ORDER.indexOf(getStatus(a)) -
        FEATURED_ORDER.indexOf(getStatus(b)),
    );
  const pastItems = filtered.filter((i) => getStatus(i) === "paused");

  return (
    <>
      <div className="mt-10 mx-4 flex flex-col items-center gap-4">
        <div
          role="group"
          aria-label="開発状況で絞り込み"
          className="flex flex-wrap justify-center gap-2"
        >
          {STATUS_TABS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={status === value}
              onClick={() => updateFilter(value, tag)}
              className={`${chipBase} ${
                status === value ? chipActive : chipInactive
              }`}
            >
              {label}
              <span className="ml-1.5 text-xs opacity-70">
                {statusCounts[value]}
              </span>
            </button>
          ))}
        </div>

        <div
          role="group"
          aria-label="技術で絞り込み"
          className="flex flex-wrap justify-center gap-2"
        >
          {tagChips.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={tag === name}
              onClick={() => updateFilter(status, tag === name ? null : name)}
              className={`${chipBase} text-xs ${
                tag === name ? chipActive : chipInactive
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-stone-500" aria-live="polite">
        {filtered.length}件表示
      </p>

      {filtered.length > 0 ? (
        <>
          {featuredItems.length > 0 && (
            <section aria-labelledby="featured-heading" className="mt-10">
              <h2 id="featured-heading" className="text-center">
                注目のプロジェクト
              </h2>
              <div className="mt-8 mx-auto flex max-w-5xl flex-col gap-8 px-4">
                {featuredItems.map((portfolio) => (
                  <PortfolioCard
                    key={portfolio.id}
                    {...toCardProps(portfolio)}
                    variant="featured"
                  />
                ))}
              </div>
            </section>
          )}

          {pastItems.length > 0 && (
            <section aria-labelledby="past-heading" className="mt-16">
              <h2 id="past-heading" className="text-center">
                非公開の作品
              </h2>
              <div className="mt-8 mr-4 ml-4 grid gap-y-20 lg:grid-cols-2 lg:gap-y-10 lg:gap-x-5 xl:grid-cols-3">
                {pastItems.map((portfolio) => (
                  <PortfolioCard
                    key={portfolio.id}
                    {...toCardProps(portfolio)}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <div className="mt-10 text-center">
          <p className="text-stone-500">該当するプロジェクトがありません。</p>
          <button
            type="button"
            onClick={() => {
              updateFilter("all", null);
            }}
            className="mt-3 text-sm text-sky-600 underline"
          >
            絞り込みを解除
          </button>
        </div>
      )}
    </>
  );
}
