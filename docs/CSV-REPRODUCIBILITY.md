# CSV verification and reproducibility

Use **Export CSV** for the selected distribution or version rows. For the full 7- or 30-day period, choose **Download full history CSV** in History. When a chart is available, expand **View latest … observations as a table** to find that button.

After the CSV downloads, choose **Save JSON manifest** next to the export control. Save it before exporting again, changing the selection or refreshing the data. If the manifest is unavailable, you still have the CSV. Repeat the export over HTTPS or on localhost with Web Crypto available.

Keep both original files. The browser may add a suffix to the CSV filename on repeat downloads. The manifest records the proposed filename. Compare the digest and byte count to identify the matching file.

```sh
shasum -a 256 "/path/to/downloaded.csv"
wc -c < "/path/to/downloaded.csv"
```

Compare the two results to `sha256` and `byteCount` in the matching JSON. The digest covers the CSV as downloaded, encoded as UTF-8 with CRLF record endings. Spreadsheet saves or line-ending conversions can change it. A match verifies byte identity with the file described by the manifest. The manifest is unsigned and provides no independent evidence of source authenticity.

## What the files describe

| Export | Rows and denominator | Manifest metadata |
| --- | --- | --- |
| Current (`zeclens.current.v2`) | Selected grouping, client, and order. Shares use the complete census population, including for the source’s top 12 version pairs. | ZecBlock statistics endpoint, observation time, grouping, client, sort and order, census version, scope, denominator, peer and crawler durations. |
| History (`zeclens.history.v1`) | All available observations and client categories in the requested period. Chart focus, zoom, and sampling only affect the chart. Each observation has its own denominator. | ZecBlock history endpoint with the requested period, first and last actual observation times, observation count, census versions and scope. |

The current CSV appends `peer_window_seconds` and `crawler_window_seconds` to the existing columns. The durations come from ZecBlock’s current aggregate, with missing values left blank in CSV and `null` in JSON. They describe the admission windows, while actual crawler uptime and peer coverage can vary. The current timestamp is the latest eligible source observation. The source does not establish exact admission bounds or a contemporaneous chain height for the census. History provides recorded sample times without per-sample admission bounds, durations, or height. The requested history period is separate from the sample’s admission windows. [Track the upstream metadata request.](https://github.com/Kenbak/zecblock/issues/719)

Current and history come from separate aggregates and can differ near the same timestamp. For comparisons, align observation times, census versions, denominators, and client categories. ZecLens explicitly adds zero-count rows for categories seen anywhere in the requested history period but omitted from that complete sample. A 30-day export can therefore add zero rows to times that also appear in a 7-day export. An absent observation remains a gap. A zero denominator has no share.

## Run the upstream attribution cases offline

Use Node.js 24+ and the local ZecBlock source at [`cbb1fb89d0a3469f7713f81f8b499c27f07f8b4d`](https://github.com/Kenbak/zecblock/tree/cbb1fb89d0a3469f7713f81f8b499c27f07f8b4d). You can download and extract the [source archive](https://github.com/Kenbak/zecblock/archive/cbb1fb89d0a3469f7713f81f8b499c27f07f8b4d.tar.gz) first. From the ZecLens repository, pass the extracted `server` directory to the check.

```sh
node scripts/check-zecblock-methodology.cjs "/path/to/pinned/zecblock/server"
```

The check verifies the exact bytes of the upstream census helper, parser and ingester before loading them. It uses reserved documentation IPs, fixed times and simulated sources. There are no npm installs or data requests. The mixed-source checks call the upstream ingestion code and stop at its injected enrichment step, before storage.

| Synthetic input | Expected result at the pinned revision |
| --- | --- |
| Two live peers with the same IP and different ports | One IP with the first valid connection’s agent. Reversing the list reverses the winner. A nonpositive protocol version is skipped. |
| Crawler duplicates for one IP | The latest verified timestamp wins in either order. The first encountered proof wins a tie. A proof exactly 3,600 seconds old is excluded, one millisecond inside is included. |
| Live peer and crawler see the same IP at different ports | One merged candidate with both observation clocks and the peer agent. Zebra crawler plus Zakura peer becomes Zakura. Zakura crawler plus Zebra peer becomes Zebra. Zebra crawler plus missing peer agent becomes Unknown. The database uses additional timestamp rules when updating previously stored identities. |
| `/Zebra:v6.0.0-rc.1+build.42/` and `/Zakura:1.11.0-modified/` | Zebra `6.0.0-rc.1+build.42` and Zakura `1.11.0-modified`. |
| Missing, blank or unparseable agent | Unknown with no version. |
| `/Unlisted:1.2.3/` | Other with version `1.2.3`. |

These cases characterize the pinned public code. They do not measure how often these inputs occur or attest the deployed upstream revision. ZecLens reads the resulting aggregates and separately validates counts, overlapping-source totals, denominators, and timestamps. Its `npm test` suite checks validation, selection, history zeros, and the CSV/manifest contract.
