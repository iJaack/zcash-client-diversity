"use strict";

// Offline characterization of the actual provider modules at the revision below.
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { createRequire } = require("node:module");
const { join, resolve } = require("node:path");
const test = require("node:test");
const { compileFunction } = require("node:vm");

const revision = "cbb1fb89d0a3469f7713f81f8b499c27f07f8b4d";
assert.equal(process.argv.length, 3, "Pass the pinned ZecBlock server directory.");
const server = resolve(process.argv[2]);
const files = [
  ["lib/node-census.js", "986f05f2ef56375cb1c9bdb2e628b081b838e1f6b1794fbbe2f699aa65ac8ac8"],
  ["lib/peer-client.js", "c5fa56b73d552a497b4a97d939c8ee162e21b8fd02c1f593ff1cbe21c79ff85d"],
  ["jobs/ingest-crawl.js", "2e3c78a4855c4bd590445c9908619ca894e7d819619157733cf7d265b82d71ef"],
];
const [censusPath, parserPath, ingestPath] = files.map(([file, sha256]) => {
  const path = join(server, file);
  assert.equal(createHash("sha256").update(readFileSync(path)).digest("hex"), sha256,
    `${file} must match Kenbak/zecblock@${revision}`);
  return path;
});
const census = require(censusPath);
const parser = require(parserPath);
const { livePeerNodes, mergeVerifiedNodes, CHAIN_PROOF, CHAIN_BLOCK_HASH } = census;
const { parsePeerClient } = parser;
const now = Date.parse("2026-12-30T12:00:00Z");
const zebra = "/Zebra:6.4.2/";
const zakura = "/Zakura:1.5.0/";
const peer = (subver, port, version = 170160) => ({
  addr: `192.0.2.1:${port}`, version, subver,
});
const crawler = (user_agent, age, port) => ({
  addr: `192.0.2.1:${port}`,
  user_agent,
  last_verified_at_ms: now - age,
  chain_verified_at_ms: now - age,
  chain_block_hash: CHAIN_BLOCK_HASH,
  chain_proof: CHAIN_PROOF,
});
const snapshot = (node) => ({ generated_at_ms: now - 1000, node_info: [node] });
const clients = (nodes) =>
  nodes.map((node) => parsePeerClient(node.user_agent).clientImpl);

test("live peers keep the first valid connection across ports of the same IP", () => {
  const a = peer(zebra, 8233);
  const b = peer(zakura, 18233);
  for (const [peers, expected] of [
    [[a, b], "Zebra"], [[b, a], "Zakura"], [[peer(zebra, 8233, 0), b], "Zakura"],
  ]) {
    assert.deepEqual(clients(livePeerNodes(peers, now)), [expected]);
  }
});

test("crawler duplicates prefer the newest proof, then the first encountered tie", () => {
  const older = crawler(zebra, 6000, 8233);
  const recent = crawler(zakura, 3000, 18233);
  const tied = crawler(zebra, 3000, 8233);
  for (const [rows, expected] of [
    [[older, recent], ["Zakura"]], [[recent, older], ["Zakura"]],
    [[tied, recent], ["Zebra"]], [[recent, tied], ["Zakura"]],
    [[crawler(zebra, 3_600_000, 8233)], []],
    [[crawler(zebra, 3_599_999, 8233)], ["Zebra"]],
  ]) {
    assert.deepEqual(clients(mergeVerifiedNodes(rows.map(snapshot), now)), expected);
  }
});

test("the provider parser distinguishes unknown and other and preserves release suffixes", () => {
  for (const [agent, client, version] of [
    ["/Zebra:v6.0.0-rc.1+build.42/", "Zebra", "6.0.0-rc.1+build.42"],
    ["/Zakura:1.11.0-modified/", "Zakura", "1.11.0-modified"],
    ["", "Unknown", null], [null, "Unknown", null],
    ["  ", "Unknown", null], ["unparsed", "Unknown", null],
    ["/Unlisted:1.2.3/", "Other", "1.2.3"],
    ["/Zebra:6.4.2/Zakura:1.5.0/", "Zakura", "1.5.0"],
  ]) {
    const { clientImpl, clientVersion } = parsePeerClient(agent);
    assert.deepEqual([clientImpl, clientVersion], [client, version]);
  }
});

test("mixed sources keep both clocks for one IP and classify using the peer agent", async () => {
  // Load actual ingester code, replacing service imports. Stop at its injected
  // enrichment boundary, before any storage. The production merge and parser
  // are exercised without a running crawler, network, npm or PostgreSQL.
  const sourceRequire = createRequire(ingestPath);
  const imports = {
    "../lib/job-utils": { log() {}, loadEnv() {} },
    "../lib/db-pool": { getPool: () => ({}) },
    "../lib/zebra-rpc": {},
    "../lib/peer-client": parser,
    "../lib/node-census": census,
    "../lib/tor-classification": {},
    "../lib/node-topology": { validateTopologySnapshots: () => ({ snapshots: [] }) },
    "../lib/node-topology-store": {},
    "../lib/census-vantages": { isPrimarySource: (source) => source === "direct" },
  };
  const load = (name) => {
    if (name.startsWith("../")) {
      assert.ok(Object.hasOwn(imports, name), `Unexpected service ${name}`);
      return imports[name];
    }
    return sourceRequire(`node:${name}`);
  };
  const module = { exports: {} };
  const loadIngester = compileFunction(
    readFileSync(ingestPath, "utf8"),
    ["require", "module", "__dirname"],
    { filename: ingestPath },
  );
  loadIngester(load, module, join(server, "jobs"));
  const stop = new Error("Reached enrichment boundary");
  for (const [crawlerAgent, peerAgent, expected] of [
    [zebra, zakura, "Zakura"], [zakura, zebra, "Zebra"], [zebra, null, "Unknown"],
  ]) {
    await assert.rejects(module.exports.ingestCrawl({
      now: () => now,
      vantages: [],
      rpc: async () => snapshot(crawler(crawlerAgent, 2000, 8233)),
      peerRpc: async () => [peer(peerAgent, 18233)],
      crunch: async ({ node_info }) => {
        assert.deepEqual(clients(node_info), [expected]);
        assert.equal(node_info[0].addr, "192.0.2.1:18233");
        assert.equal(node_info[0].last_peer_seen_at_ms, now);
        assert.equal(node_info[0].chain_verified_at_ms, now - 2000);
        throw stop;
      },
    }), (error) => error === stop);
  }
});
