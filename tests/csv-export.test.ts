import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { normalizeHistory, type Census } from "../src/lib/census.ts";
import { csvManifest, currentCsvExport, historyCsvExport } from "../src/lib/csvExport.ts";
import { defaultView, selectCensusRows } from "../src/lib/dashboardView.ts";

const census: Census = {
  observedAt: "2026-10-29T18:10:01.111Z",
  total: 4,
  identified: 4,
  coverage: 100,
  countries: null,
  clients: [
    { name: "Zebra", count: 1, share: 25 },
    { name: "Zèbre", count: 3, share: 75 },
  ],
  versions: [{ client: "Zèbre", version: "6.0.0-rc.1+build.42", count: 3 }],
  censusVersion: 3,
  scope: "live-peers-and-chain-qualified-crawler-unique-ips",
  crawlerNodes: null,
  localPeerNodes: null,
  overlapNodes: null,
  peerWindowSeconds: 900,
  crawlerWindowSeconds: null,
};

test("current export appends measured windows and hashes the exact UTF-8 CRLF bytes", async () => {
  const view = { ...defaultView, view: "versions", client: "Zèbre", order: "asc" } as const;
  const file = currentCsvExport({ ...census, ...selectCensusRows(census, view) }, view);
  const bytes = Buffer.from(file.csv, "utf8");
  const manifest = await csvManifest(file, new Blob([file.csv]));
  const [header, row, end] = file.csv.split("\r\n");
  assert.equal(header, [
    "record_type", "observed_at", "source", "census_version", "scope",
    "observed_nodes", "identified_nodes", "coverage_percent", "client", "version",
    "count", "share_percent", "peer_window_seconds", "crawler_window_seconds",
  ].map((column) => `"${column}"`).join(","));
  assert.match(row, /"4","4","100","Zèbre","6\.0\.0-rc\.1\+build\.42","3","75","900",""$/);
  assert.equal(end, "");
  assert.equal(manifest.filename, "zcash-client-diversity-2026-10-29T18-10-01-111Z.csv");
  assert.equal(manifest.byteCount, bytes.length);
  assert.ok(manifest.byteCount > file.csv.length);
  assert.equal(manifest.sha256, createHash("sha256").update(bytes).digest("hex"));
  assert.notEqual(manifest.sha256, createHash("sha256").update(file.csv.replaceAll("\r\n", "\n")).digest("hex"));
  assert.equal(manifest.manifestSchema, "zeclens.csv-manifest.v1");
  assert.equal(manifest.csvSchema, "zeclens.current.v2");
  assert.deepEqual(manifest, {
    manifestSchema: "zeclens.csv-manifest.v1",
    filename: manifest.filename,
    byteCount: bytes.length,
    sha256: manifest.sha256,
    csvSchema: "zeclens.current.v2",
    source: "https://api.zecblock.com/v1/network/nodes/stats",
    observedAt: census.observedAt,
    selection: { view: "versions", client: "Zèbre", sort: "nodes", order: "asc" },
    methodology: {
      censusVersion: 3,
      scope: census.scope,
      totalObservedIps: 4,
      peerWindowSeconds: 900,
      crawlerWindowSeconds: null,
    },
  });
});

test("current client rows retain separate missing and measured durations", () => {
  const file = currentCsvExport(
    { ...census, versions: [], peerWindowSeconds: null, crawlerWindowSeconds: 3600 },
    defaultView,
  );
  for (const row of file.csv.trimEnd().split("\r\n").slice(1)) {
    assert.match(row, /"","3600"$/);
  }
  const missing = currentCsvExport(
    { ...census, versions: [], peerWindowSeconds: null },
    defaultView,
  );
  for (const row of missing.csv.trimEnd().split("\r\n").slice(1)) {
    assert.match(row, /"",""$/);
  }
});

test("history export distinguishes observed bounds and categories from the requested period", async () => {
  const first = "2026-10-10T00:00:00.000Z";
  const last = "2026-10-24T11:00:00.000Z";
  const recent = { time: last, activeNodes: 1, identifiedClientNodes: 1, clientCounts: { Zebra: 1 } };
  const old = { ...recent, time: first, clientCounts: { Zakura: 1 } };
  const meta = { network: "mainnet" };
  const long = normalizeHistory({ meta, data: { period: "30d", snapshots: [recent, old] } });
  const short = normalizeHistory({ meta, data: { period: "7d", snapshots: [recent] } });
  const file = historyCsvExport(long, "30d");
  const manifest = await csvManifest(file, new Blob([file.csv]));
  assert.equal(manifest.filename, "zcash-client-share-history.csv");
  assert.equal(manifest.source, "https://api.zecblock.com/v1/network/nodes/history?period=30d");
  assert.equal(manifest.csvSchema, "zeclens.history.v1");
  assert.ok("requestedPeriod" in manifest);
  assert.equal(manifest.requestedPeriod, "30d");
  assert.equal(manifest.firstObservedAt, first);
  assert.equal(manifest.lastObservedAt, last);
  assert.equal(manifest.observationCount, 2);
  assert.deepEqual(manifest.methodology, { censusVersions: [3], scope: census.scope });
  assert.equal(manifest.byteCount, Buffer.byteLength(file.csv));
  assert.equal(manifest.sha256, createHash("sha256").update(file.csv).digest("hex"));
  assert.ok(file.csv.includes(`"${last}","Zakura","0","0"`));
  assert.ok(!historyCsvExport(short, "7d").csv.includes("Zakura"));
});
