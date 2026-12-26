# Universal IoT Dashboard

Explore sensor readings in a static web app. Switch devices, inspect the latest value for each metric, plot a selected series and export the selected device's records as CSV. No build step or external scripts.

## Try it

Open `index.html` in a modern browser. The two demo devices use simulated readings. Change the device and the metric, then select **Export CSV**. The chart spaces samples evenly in arrival order. Its endpoints show local times.

## Connect live data

1. From this directory run `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000.
2. Configure the collector to allow that exact origin. With Termux IoT Server, set `IOT_ORIGIN=http://127.0.0.1:8000` before starting it.
3. Open **Connect a server**, enter the trusted server origin (e.g. http://192.168.1.50:8080) and token. The browser sends the token to that host. Keep plain HTTP on an isolated test network.
4. Expect a refresh every five seconds. If disconnected, the last snapshot stays visible. Reconnect manually or use **Load demo** to clear the token.

Any compatible backend can serve authenticated GET requests at `/api/readings` using a Bearer token. Return a bounded JSON array ordered oldest first with Unix milliseconds and numeric metrics.

```json
[{"device":"node-7","ts":1767225600000,"metrics":{"temperature_c":21.5,"humidity_pct":48}}]
```

Use 1–32 ASCII letters, digits, underscores or hyphens for names. Avoid leading hyphens. Include units in metric names. Cross-origin servers must allow the Authorization header. The dashboard has no database.

## Tests

Run `node test.cjs` with Node 20+ and IOT_TOKEN unset. This tests the demo with a minimal DOM. For an optional integration check, use a local collector containing only node-7 with temperature_c of -1.25 as its first metric and export IOT_TOKEN.

## Verification status

Prototype. Node smoke tests and a local collector integration check passed. Browser rendering awaits verification. The browser workflow checks two widths and saves screenshots for visual review. Look for readable controls, a visible chart and unclipped labels on both screenshots.
