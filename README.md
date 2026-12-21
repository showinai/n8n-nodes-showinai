# n8n-nodes-showinai

Official [ShowInAI](https://www.showinai.com/) community node for **n8n** — automate multi-platform social posting across 28+ channels, generate SEO articles and vertical AI short videos, and trigger AI search visibility (GEO) audits directly inside your n8n workflows.

## Installation

In n8n, open **Settings > Community Nodes**, click **Install**, and enter:

```
n8n-nodes-showinai
```

Or install manually in your self-hosted n8n instance:

```bash
npm install n8n-nodes-showinai
```

## Credentials

Create a scoped API key in your [ShowInAI Workspace](https://www.showinai.com/register/?plan=mcp_payg_v1) and add it to the **ShowInAI API** credential in n8n.

## Operations

- **Publish (`publishContent`)**: Auto post or save draft-first updates across 28+ connected social and blog channels (LinkedIn, X, Reddit, Medium, WordPress, Bluesky, Telegram, and more) with deterministic idempotency keys and canonical URL preservation.
- **Content (`generateContent`)**: Generate citation-ready SEO articles, 10s/60s vertical AI videos, or 3-minute podcasts.
- **Audit (`triggerAudit`)**: Run technical AI readiness and visibility scans on your sites.

## Documentation & Links

- [n8n Social Media Automation Guide](https://www.showinai.com/integrations/n8n-social-media-automation/)
- [Multi-Platform Publishing API](https://www.showinai.com/features/agent-multi-platform-publishing/)
- [ShowInAI Homepage](https://www.showinai.com/)

## License

MIT
