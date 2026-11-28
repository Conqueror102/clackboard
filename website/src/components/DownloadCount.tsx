"use client";

import { useEffect, useState } from "react";

// How many times Clackboard has been downloaded: GitHub counts every installer download on
// every release, and the site adds them up in the browser. Only installers count (.dmg, .exe,
// .deb, .rpm, .AppImage), not checksums or update archives. The total is kept for ten minutes
// per visitor so the page stays well inside GitHub's API limits.

const API = "https://api.github.com/repos/Conqueror102/clackboard/releases?per_page=100";
const INSTALLER = /\.(dmg|exe|deb|rpm|AppImage)$/;
const CACHE_KEY = "clackboard.downloads.v1";
const CACHE_MS = 10 * 60 * 1000;

type Release = { assets: { name: string; download_count: number }[] };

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
      const n = releases.reduce(
        (sum, r) => sum + r.assets.filter((a) => INSTALLER.test(a.name)).reduce((s, a) => s + a.download_count, 0),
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

/** "1,234 downloads", or nothing until the number is known (and nothing if GitHub can't be reached). */
export function DownloadCount({ className = "" }: { className?: string }) {
  const [n, setN] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    void fetchTotal().then((v) => alive && setN(v));
    return () => {
      alive = false;
    };
  }, []);

  if (n == null || n === 0) return null;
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
