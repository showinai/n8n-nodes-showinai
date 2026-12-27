# n8n-nodes-showinai

Official [ShowInAI](https://www.showinai.com/) community node for **n8n** — automate multi-platform social posting across 25+ channels, generate SEO articles and vertical AI short videos, and trigger AI search visibility (GEO) audits directly inside your n8n workflows.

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

- **Publish (`listChannels`, `publishContent`, `getDelivery`)**: List connected channels, auto post or save draft-first updates across 25+ connected social and blog channels (LinkedIn, X, Reddit, Medium, WordPress, Bluesky, Telegram, and more), and poll delivery status.
- **Content (`generate`, `estimate`, `getStatus`)**: Generate citation-ready SEO articles, 5s–30s vertical AI short videos (`video_ai_gen_lite`), 60s explainer videos (`video_standard`), or 3-minute podcasts (`podcast_standard`).
- **Audit (`create`, `getStatus`)**: Run technical AI readiness and visibility scans on your sites.
- **Site & Decisions (`listSites`, `listDecisions`, `pageDraft`)**: List owned sites, fetch pending Decision Brain proposals, and generate safe page fix drafts.

## Documentation & Links

- [n8n Social Media Automation Guide](https://www.showinai.com/integrations/n8n-social-media-automation/)
- [Multi-Platform Publishing API](https://www.showinai.com/features/agent-multi-platform-publishing/)
- [ShowInAI Homepage](https://www.showinai.com/)

## License

MIT
