import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { csvManifest } from "../lib/csvExport.ts";
import type { CsvExport } from "../lib/csvExport.ts";

type ManifestState =
  | { status: "preparing" | "failed" }
  | { status: "ready"; url: string; filename: string };

export function useCsvDownload(context: object) {
  const [manifest, setManifest] = useState<ManifestState | null>(null);
  const discard = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    setManifest(null);
    return () => {
      discard.current?.();
      discard.current = null;
    };
  }, [context]);

  function download(file: CsvExport) {
    const blob = new Blob([file.csv], { type: "text/csv;charset=utf-8" });
    const csvUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = csvUrl;
    link.download = file.filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(csvUrl), 1000);

    discard.current?.();
    let active = true;
    let manifestUrl: string | undefined;
    discard.current = () => {
      active = false;
      if (manifestUrl) URL.revokeObjectURL(manifestUrl);
    };
    setManifest({ status: "preparing" });
    void csvManifest(file, blob)
      .then((result) => {
        if (!active) return;
        const json = new Blob([JSON.stringify(result, null, 2) + "\n"], {
          type: "application/json",
        });
        manifestUrl = URL.createObjectURL(json);
        setManifest({
          status: "ready",
          url: manifestUrl,
          filename: file.filename.replace(/\.csv$/, ".manifest.json"),
        });
      })
      .catch(() => {
        if (active) setManifest({ status: "failed" });
      });
  }
  return { download, manifest };
}

export function CsvDownload({
  children,
  className,
  disabled,
  label,
  manifest,
  onDownload,
}: {
  children: ReactNode;
  className: string;
  disabled?: boolean;
  label: string;
  manifest: ManifestState | null;
  onDownload: () => void;
}) {
  return (
    <div className="csv-download">
      <button
        type="button"
        className={className}
        disabled={disabled}
        onClick={onDownload}
      >
        {children}
      </button>
      <span className="csv-manifest" role="status">
        {manifest?.status === "preparing" && "Preparing manifest…"}
        {manifest?.status === "failed" &&
          "Manifest unavailable. Export again to retry."}
        {manifest?.status === "ready" && (
          <a
            href={manifest.url}
            download={manifest.filename}
            aria-label={`Save JSON manifest for ${label} CSV`}
          >
            Save JSON manifest
          </a>
        )}
      </span>
    </div>
  );
}
