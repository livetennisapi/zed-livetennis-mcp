<div align="center">

<img src="https://raw.githubusercontent.com/livetennisapi/.github/main/profile/banner.jpg" alt="Live Tennis API" width="640">

# Live Tennis MCP Server — Zed Extension

**Zed extension for the [Live Tennis API](https://livetennisapi.com).**

Registers the [Live Tennis API](https://livetennisapi.com) MCP server as a context server in
[Zed](https://zed.dev). The agent panel gets real-time and historical tennis for ATP, WTA,
Challenger, ITF and juniors.

[![ci](https://github.com/livetennisapi/zed-livetennis-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/livetennisapi/zed-livetennis-mcp/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[**Documentation**](https://docs.livetennisapi.com) · [**Pricing**](https://livetennisapi.com/pricing) · [**Get a free API key**](https://livetennisapi.com/subscribe/free)

</div>

---

Live scores, players, fixtures and tournaments are on the free plan. Recent
results, the 1968 to 2022 archive and head-to-heads need BASIC. Match timelines,
market prices, ranking tables, player records, in-play statistics, charting,
rankings as of a date and model analysis need ULTRA. Match timelines, market
prices, ranking tables and player records were on PRO until 30 December 2026.
A Pro subscription that was active when the change took effect keeps these
while it runs.

## Installation

1. Install this extension from Zed's extension registry (`zed: extensions`).
2. Get a **free** API key at <https://livetennisapi.com/subscribe/free>.
3. Add it to your Zed settings:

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

Requires **Node.js v20+**. The [`livetennisapi-mcp`](https://www.npmjs.com/package/livetennisapi-mcp)
npm package is installed and kept up to date automatically by Zed — you do not need to install it.

## Settings

| Setting | Type | Required | Description |
|---------|------|----------|-------------|
| `api_key` | string | yes | Your Live Tennis API key (`twjp_…`) |

## Tools

<!-- livetennisapi-mcp:table begin (written by scripts/sync-tools.mjs from tools.manifest.json, do not edit) -->
All 25 tools are read-only. A tool above your plan is not an error. It answers with a plain-English note naming the plan it needs.

| Tool | Title | Plan |
|------|-------|------|
| `get_live_matches` | Live matches | Free |
| `get_upcoming_matches` | Upcoming matches | Free |
| `get_match` | Match detail | Free |
| `get_match_score` | Match score | Free |
| `search_players` | Search players | Free |
| `get_player` | Player profile | Free |
| `get_fixtures` | Fixture schedule | Free |
| `search_tournaments` | Tournament catalogue | Free |
| `get_tournament` | Tournament detail | Free |
| `get_recent_results` | Recent results | Basic or any History plan |
| `search_archive_matches` | Results archive (1968–2022) | Basic or any History plan |
| `get_archive_match` | Archive result detail | Basic or any History plan |
| `search_archive_players` | Archive player bios | Basic or any History plan |
| `get_archive_career` | Archive career aggregates | Basic or any History plan |
| `get_h2h` | Head-to-head | Basic or any History plan |
| `get_match_events` | Match timeline | Ultra |
| `get_match_odds` | Match market prices | Ultra |
| `get_rankings` | Rankings listing | Ultra |
| `player_stats` | Player record and splits | Ultra |
| `get_match_analysis` | Model analysis | Ultra |
| `get_player_rankings` | Player rankings as of a date | Ultra |
| `get_match_statistics` | Match statistics | Ultra |
| `get_charting_player` | Charting: player career profile | Ultra |
| `get_charting_match` | Charting: one match, every stat family | Ultra |
| `check_api_status` | API status and plan | No key needed |

Generated from the tool list of `livetennisapi-mcp` 1.7.4.
<!-- livetennisapi-mcp:table end -->

Any History plan also covers the Basic history tools, on top of a free key. Run
`check_api_status` to see which plan your key is on.

## Quotas

| Plan | Per minute | Per day | Price |
|------|-----------:|--------:|-------|
| FREE | 30 | 100 | $0 |
| BASIC | 60 | 1,000 | $9.99/mo |
| PRO | 300 | 10,000 | $29.99/mo |
| ULTRA | 600 | 500,000 | $99.99/mo |

On a free key (100 requests/day), poll no faster than every 15 minutes.

## How it works

Zed's extension API starts a context server by spawning a **process**, so the server runs locally
over stdio rather than as a remote HTTP endpoint. On startup the extension:

1. resolves the latest published version of `livetennisapi-mcp` and installs or updates it via
   Zed's npm APIs (the server is never vendored into this extension);
2. spawns it with the Node binary Zed provides;
3. passes your `api_key` to that process as `LIVETENNISAPI_KEY`.

Your key is read **only** from your Zed settings and is never read from the ambient environment.

## Development

```bash
rustup target add wasm32-wasip2
cargo build --release --target wasm32-wasip2
```

To test locally: `zed: extensions` → **Install Dev Extension** → select this directory.

## Links

- Docs: <https://docs.livetennisapi.com>
- Free key: <https://livetennisapi.com/subscribe/free>
- Discord: <https://discord.gg/f8WUZHgDm6>
- GitHub org: <https://github.com/livetennisapi>
- Server source: <https://github.com/livetennisapi/livetennisapi-mcp>

## License

MIT — see [LICENSE](LICENSE).

## Affiliate program

Know developers who need tennis data? The [affiliate program](https://affiliates.livetennisapi.com/program) pays 51% recurring commission for the life of every referred subscription — 30-day cookie, and the people you refer get 10% off.
