import { CENSUS_SCOPE, CENSUS_SOURCE_URL, csvForCensus } from "./census.ts";
import type { Census, HistoryPoint } from "./census.ts";
import type { DashboardView } from "./dashboardView.ts";
import { HISTORY_SOURCE_URL, historyCsv } from "./history.ts";

type CurrentSelection = Pick<DashboardView, "view" | "client" | "sort" | "order">;

export type CsvExport = {
  csv: string;
  filename: string;
  metadata: CurrentMetadata | HistoryMetadata;
};

type CurrentMetadata = {
  csvSchema: "zeclens.current.v2";
  source: string;
  observedAt: string;
  selection: CurrentSelection;
  methodology: {
    censusVersion: number;
    scope: string;
    totalObservedIps: number;
    peerWindowSeconds: number | null;
    crawlerWindowSeconds: number | null;
  };
};

type HistoryMetadata = {
  csvSchema: "zeclens.history.v1";
  source: string;
  requestedPeriod: DashboardView["period"];
  firstObservedAt: string | null;
  lastObservedAt: string | null;
  observationCount: number;
  methodology: {
    censusVersions: number[];
    scope: string;
  };
};

export function currentCsvExport(
  census: Census,
  { view, client, sort, order }: CurrentSelection,
): CsvExport {
  return {
    csv: csvForCensus(census),
    filename: `zcash-client-diversity-${census.observedAt.replace(/[:.]/g, "-")}.csv`,
    metadata: {
      csvSchema: "zeclens.current.v2",
      source: CENSUS_SOURCE_URL,
      observedAt: census.observedAt,
      selection: { view, client, sort, order },
      methodology: {
        censusVersion: census.censusVersion,
        scope: census.scope,
        totalObservedIps: census.total,
        peerWindowSeconds: census.peerWindowSeconds,
        crawlerWindowSeconds: census.crawlerWindowSeconds,
      },
    },
  };
}

/** Receives the complete, chronologically ordered points passed to the CSV. */
export function historyCsvExport(
  points: HistoryPoint[],
  requestedPeriod: DashboardView["period"],
): CsvExport {
  return {
    csv: historyCsv(points),
    filename: "zcash-client-share-history.csv",
    metadata: {
      csvSchema: "zeclens.history.v1",
      source: `${HISTORY_SOURCE_URL}?period=${requestedPeriod}`,
      requestedPeriod,
      firstObservedAt: points[0]?.at ?? null,
      lastObservedAt: points.at(-1)?.at ?? null,
      observationCount: points.length,
      methodology: {
        censusVersions: [...new Set(points.map((point) => point.censusVersion))],
        scope: CENSUS_SCOPE,
      },
    },
  };
}

export async function csvManifest(
  { filename, metadata }: CsvExport,
  blob: Blob,
) {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error("SHA-256 is unavailable.");
  const digest = await subtle.digest("SHA-256", await blob.arrayBuffer());
  return {
    manifestSchema: "zeclens.csv-manifest.v1",
    filename,
    byteCount: blob.size,
    sha256: Array.from(new Uint8Array(digest), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join(""),
    ...metadata,
  };
}
