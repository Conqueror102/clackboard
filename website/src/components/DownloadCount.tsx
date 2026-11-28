"use client";

import { useEffect, useState } from "react";

// How many times Clackboard has been downloaded: GitHub counts every installer download on
// every release, and the site adds them up in the browser. Only installers count (.dmg, .exe,
// .deb, .rpm, .AppImage), not checksums or update archives. The total is kept for ten minutes
// per visitor so the page stays well inside GitHub's API limits.
//
// GitHub can't tell people from machines, so the number is cleaned up and held back:
// * Releases up to v0.2.1 fetched each installer back once to compute its checksum. Those
//   downloads are subtracted. Later releases compute checksums from the build, so they add none.
// * Crawlers and scanners still fetch new releases, so the count only shows from MIN_SHOWN up,
//   when they're a small share of it.

const API = "https://api.github.com/repos/Conqueror102/clackboard/releases?per_page=100";
const INSTALLER = /\.(dmg|exe|deb|rpm|AppImage)$/;
const CACHE_KEY = "clackboard.downloads.v2";
const MIN_SHOWN = 100;
/** Downloads per installer our own release workflow made, by release. */
const WORKFLOW_FETCHES: Record<string, number> = { "v0.1.0": 1, "v0.2.0": 1, "v0.2.1": 1 };
const CACHE_MS = 10 * 60 * 1000;

type Release = { tag_name: string; assets: { name: string; download_count: number }[] };

let pending: Promise<number | null> | null = null;

function fetchTotal(): Promise<number | null> {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? "null") as { n: number; at: number } | null;
    if (saved && Date.now() - saved.at < CACHE_MS) return Promise.resolve(saved.n);
  } catch {
    // Storage unavailable: just ask GitHub.
  }
  // Several counters on one page share a single request.
  pending ??= fetch(API, { headers: { Accept: "application/vnd.github+json" } })
    .then((r) => (r.ok ? (r.json() as Promise<Release[]>) : null))
    .then((releases) => {
      if (!releases) return null;
      const ours = (tag: string) => WORKFLOW_FETCHES[tag] ?? 0;
      const n = releases.reduce(
        (sum, r) =>
          sum +
          r.assets
            .filter((a) => INSTALLER.test(a.name))
            .reduce((s, a) => s + Math.max(0, a.download_count - ours(r.tag_name)), 0),
        0,
      );
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ n, at: Date.now() }));
      } catch {
        // Fine without the cache.
      }
      return n;
    })
    .catch(() => null);
  return pending;
}

const format = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M` : n >= 10_000 ? `${Math.round(n / 1000)}k` : n.toLocaleString("en");

/** "1,234 downloads", or nothing until the number is known and at least MIN_SHOWN. */
export function DownloadCount({ className = "" }: { className?: string }) {
  const [n, setN] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    void fetchTotal().then((v) => alive && setN(v));
    return () => {
      alive = false;
    };
  }, []);

  if (n == null || n < MIN_SHOWN) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 tabular-nums ${className}`}>
      <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden className="text-seal">
        <path d="M8 2v8m0 0L4.5 6.5M8 10l3.5-3.5M3 13.5h10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>
        <b className="font-semibold text-ink">{format(n)}</b> {n === 1 ? "download" : "downloads"}
      </span>
    </span>
  );
}
