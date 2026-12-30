# Live Tennis MCP Server — Setup

Gives Zed's agent real-time and historical tennis data. Live scores, players, fixtures and
tournaments are on the free plan. Recent results, the 1968 to 2022 archive and head-to-heads need
BASIC. Match timelines, market prices, ranking tables, player records, in-play statistics,
charting, rankings as of a date and model analysis need ULTRA. Match timelines, market prices,
ranking tables and player records were on PRO until 30 December 2026. A Pro subscription that was
active when the change took effect keeps these while it runs.

## 1. Get an API key

Sign up for a **free** key at:

**<https://livetennisapi.com/subscribe/free>**

Your key looks like `twjp_…`.

## 2. Add the key to your Zed settings

Open `zed: open settings` from the command palette and add:

```json
{
  "context_servers": {
    "livetennis-mcp": {
      "settings": {
        "api_key": "twjp_your_key_here"
      }
    }
  }
}
```

That's the only required setting.

## Requirements

- **Node.js** v20 or newer.

The `livetennisapi-mcp` npm package is downloaded and kept up to date automatically — you do not
need to install it yourself.

## Available tools

Every tool is read-only. The full list, with the plan each one needs, is in the
[README](https://github.com/livetennisapi/zed-livetennis-mcp#tools). Any History plan
also covers the Basic history tools, on top of a free key. Run `check_api_status`
to see which plan your key is on.

## Troubleshooting

**"Missing `settings`" or the setup panel keeps appearing** — the `api_key` field is absent or
empty. Re-check the JSON above; the key belongs under `settings`, not at the top level of the
context server entry.

**Authentication errors from the tools** — run `check_api_status` in the agent panel; it reports
whether the key is valid and how much quota remains.

**Server fails to start** — confirm `node --version` is 20 or newer.

## Links

- Live Tennis API docs: <https://docs.livetennisapi.com>
- npm package: <https://www.npmjs.com/package/livetennisapi-mcp>
