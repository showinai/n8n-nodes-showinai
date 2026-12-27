"use strict";

const crypto = require("node:crypto");

function makeIdem(prefix) {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "")}`;
}

function validateBaseUrl(rawUrl) {
  const cleaned = String(rawUrl || "https://api.showinai.com").trim().replace(/\/+$/, "");
  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch {
    throw new Error("Invalid ShowInAI baseUrl");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("ShowInAI baseUrl must use http(s)");
  }
  if (parsed.username || parsed.password) {
    throw new Error("ShowInAI baseUrl must not contain embedded credentials");
  }
  return cleaned;
}

function requireNonEmpty(val, name) {
  const s = String(val || "").trim();
  if (!s) throw new Error(`${name} is required`);
  return s;
}

class ShowInAi {
  constructor() {
    this.description = {
      displayName: "ShowInAI",
      name: "showInAi",
      icon: "file:showinai.svg",
      group: ["transform"],
      version: 1,
      subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
      description: "Run GEO/SEO audits, generate AI articles & videos, and publish across 25+ platforms",
      defaults: { name: "ShowInAI" },
      inputs: ["main"],
      outputs: ["main"],
      credentials: [{ name: "showInAiApi", required: true }],
      properties: [
        {
          displayName: "Resource",
          name: "resource",
          type: "options",
          noDataExpression: true,
          options: [
            { name: "Publish", value: "publish" },
            { name: "Content", value: "content" },
            { name: "Audit", value: "audit" },
            { name: "Site & Decisions", value: "site" },
          ],
          default: "publish",
        },
        // --- Publish Operations ---
        {
          displayName: "Operation",
          name: "operation",
          type: "options",
          noDataExpression: true,
          displayOptions: { show: { resource: ["publish"] } },
          options: [
            { name: "Publish Content", value: "publishContent", action: "Publish content to channels" },
            { name: "List Connected Channels", value: "listChannels", action: "List connected publishing channels" },
            { name: "Get Delivery Status", value: "getDelivery", action: "Get publish delivery status" },
          ],
          default: "publishContent",
        },
        // --- Content Operations ---
        {
          displayName: "Operation",
          name: "operation",
          type: "options",
          noDataExpression: true,
          displayOptions: { show: { resource: ["content"] } },
          options: [
            { name: "Generate Article / Video", value: "generate", action: "Generate content asset" },
            { name: "Estimate Credits", value: "estimate", action: "Estimate credit cost" },
            { name: "Get Order Status", value: "getStatus", action: "Get content generation status" },
          ],
          default: "generate",
        },
        // --- Audit Operations ---
        {
          displayName: "Operation",
          name: "operation",
          type: "options",
          noDataExpression: true,
          displayOptions: { show: { resource: ["audit"] } },
          options: [
            { name: "Create GEO/SEO Audit", value: "create", action: "Create a technical readiness audit" },
            { name: "Get Audit Status", value: "getStatus", action: "Get audit status and issues" },
          ],
          default: "create",
        },
        // --- Site & Decisions Operations ---
        {
          displayName: "Operation",
          name: "operation",
          type: "options",
          noDataExpression: true,
          displayOptions: { show: { resource: ["site"] } },
          options: [
            { name: "List Sites", value: "listSites", action: "List connected workspace sites" },
            { name: "List Pending Decisions", value: "listDecisions", action: "List pending Decision Brain proposals" },
            { name: "Generate Page Draft", value: "pageDraft", action: "Generate GEO page optimization draft" },
          ],
          default: "listSites",
        },
        // --- Fields ---
        {
          displayName: "Channels",
          name: "channels",
          type: "multiOptions",
          typeOptions: { loadOptionsMethod: "getPublishChannels" },
          default: [],
          required: true,
          displayOptions: { show: { resource: ["publish"], operation: ["publishContent"] } },
        },
        {
          displayName: "Title",
          name: "title",
          type: "string",
          default: "",
          displayOptions: { show: { resource: ["publish"], operation: ["publishContent"] } },
        },
        {
          displayName: "Body (Markdown / HTML)",
          name: "body",
          type: "string",
          typeOptions: { rows: 6 },
          default: "",
          required: true,
          displayOptions: { show: { resource: ["publish"], operation: ["publishContent"] } },
        },
        {
          displayName: "Save as Draft",
          name: "draft",
          type: "boolean",
          default: false,
          displayOptions: { show: { resource: ["publish"], operation: ["publishContent"] } },
        },
        {
          displayName: "Canonical URL",
          name: "canonicalUrl",
          type: "string",
          default: "",
          displayOptions: { show: { resource: ["publish"], operation: ["publishContent"] } },
        },
        {
          displayName: "Site ID",
          name: "siteId",
          type: "string",
          default: "",
          description: "Optional site ID (required when using a site-scoped API key)",
          displayOptions: { show: { resource: ["publish"], operation: ["publishContent"] } },
        },
        {
          displayName: "Delivery ID",
          name: "deliveryId",
          type: "string",
          default: "",
          required: true,
          displayOptions: { show: { resource: ["publish"], operation: ["getDelivery"] } },
        },
        {
          displayName: "Asset Type",
          name: "assetType",
          type: "options",
          options: [
            { name: "Deep GEO/SEO Article", value: "article_deep" },
            { name: "Social Media Post", value: "social_post" },
            { name: "Branded Image Pack", value: "image_pack" },
            { name: "Directory Pitch Kit", value: "directory_pitch_kit" },
            { name: "AI Short Video (Lite)", value: "video_ai_gen_lite" },
            { name: "Explainer Video (Standard)", value: "video_standard" },
            { name: "Podcast (Standard)", value: "podcast_standard" },
          ],
          default: "article_deep",
          displayOptions: { show: { resource: ["content"], operation: ["generate", "estimate"] } },
        },
        {
          displayName: "Topic",
          name: "topic",
          type: "string",
          default: "",
          required: true,
          displayOptions: { show: { resource: ["content"], operation: ["generate"] } },
        },
        {
          displayName: "Brief",
          name: "brief",
          type: "string",
          typeOptions: { rows: 4 },
          default: "",
          displayOptions: { show: { resource: ["content"], operation: ["generate"] } },
        },
        {
          displayName: "Duration (Seconds)",
          name: "durationSeconds",
          type: "number",
          default: 0,
          displayOptions: { show: { resource: ["content"], operation: ["generate", "estimate"] } },
        },
        {
          displayName: "Site ID",
          name: "siteId",
          type: "string",
          default: "",
          description: "Optional site ID (required when using a site-scoped API key)",
          displayOptions: { show: { resource: ["content"], operation: ["generate"] } },
        },
        {
          displayName: "Order ID",
          name: "orderId",
          type: "string",
          default: "",
          required: true,
          displayOptions: { show: { resource: ["content"], operation: ["getStatus"] } },
        },
        {
          displayName: "Target URL",
          name: "url",
          type: "string",
          default: "",
          displayOptions: { show: { resource: ["audit"], operation: ["create"] } },
        },
        {
          displayName: "Site ID",
          name: "siteId",
          type: "string",
          default: "",
          description: "Optional site ID (use instead of Target URL for site-scoped API keys)",
          displayOptions: { show: { resource: ["audit"], operation: ["create"] } },
        },
        {
          displayName: "Audit ID",
          name: "auditId",
          type: "string",
          default: "",
          required: true,
          displayOptions: { show: { resource: ["audit"], operation: ["getStatus"] } },
        },
        {
          displayName: "Site ID",
          name: "siteId",
          type: "string",
          default: "",
          required: true,
          displayOptions: { show: { resource: ["site"], operation: ["listDecisions", "pageDraft"] } },
        },
        {
          displayName: "Target Path",
          name: "targetPath",
          type: "string",
          default: "/",
          displayOptions: { show: { resource: ["site"], operation: ["pageDraft"] } },
        },
      ],
    };

    this.methods = {
      loadOptions: {
        async getPublishChannels() {
          const creds = await this.getCredentials("showInAiApi");
          const base = validateBaseUrl(creds.baseUrl);
          const res = await this.helpers.httpRequest({
            method: "GET",
            url: `${base}/v1/channels?limit=50`,
            headers: { Authorization: `Bearer ${creds.apiKey}`, Accept: "application/json" },
            json: true,
          });
          const rows = res?.data?.channels || [];
          return rows.map((c) => ({
            name: `${c.display_label || c.channel} (${c.status})`,
            value: c.channel,
          }));
        },
      },
    };
  }

  async execute() {
    const items = this.getInputData();
    const creds = await this.getCredentials("showInAiApi");
    const base = validateBaseUrl(creds.baseUrl);
    const headers = {
      Authorization: `Bearer ${creds.apiKey}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    };

    const returnData = [];
    for (let i = 0; i < items.length; i++) {
      const resource = this.getNodeParameter("resource", i);
      const operation = this.getNodeParameter("operation", i);
      let req;

      if (resource === "publish" && operation === "listChannels") {
        req = { method: "GET", url: `${base}/v1/channels?limit=50` };
      } else if (resource === "publish" && operation === "publishContent") {
        const channels = this.getNodeParameter("channels", i);
        if (!Array.isArray(channels) || channels.length === 0) {
          throw new Error("channels must contain at least one publishing channel");
        }
        const body = {
          channels,
          body: this.getNodeParameter("body", i),
          draft: Boolean(this.getNodeParameter("draft", i, false)),
          idempotency_key: makeIdem("n8n_pub"),
        };
        const title = this.getNodeParameter("title", i, "");
        const canonical = this.getNodeParameter("canonicalUrl", i, "");
        const siteId = String(this.getNodeParameter("siteId", i, "") || "").trim();
        if (title) body.title = title;
        if (canonical) body.canonical_url = canonical;
        if (siteId) body.site_id = siteId;
        req = { method: "POST", url: `${base}/v1/publish`, body };
      } else if (resource === "publish" && operation === "getDelivery") {
        const id = requireNonEmpty(this.getNodeParameter("deliveryId", i), "deliveryId");
        req = { method: "GET", url: `${base}/v1/deliveries/${encodeURIComponent(id)}` };
      } else if (resource === "content" && operation === "estimate") {
        const body = { asset_type: this.getNodeParameter("assetType", i) };
        const dur = Number(this.getNodeParameter("durationSeconds", i, 0));
        if (Number.isFinite(dur) && Math.trunc(dur) > 0) body.duration_seconds = Math.trunc(dur);
        req = { method: "POST", url: `${base}/v1/content/estimate`, body };
      } else if (resource === "content" && operation === "generate") {
        const body = {
          asset_type: this.getNodeParameter("assetType", i),
          topic: this.getNodeParameter("topic", i),
          draft_only: true,
          idempotency_key: makeIdem("n8n_gen"),
        };
        const brief = this.getNodeParameter("brief", i, "");
        const dur = Number(this.getNodeParameter("durationSeconds", i, 0));
        const siteId = String(this.getNodeParameter("siteId", i, "") || "").trim();
        if (brief) body.brief = brief;
        if (Number.isFinite(dur) && Math.trunc(dur) > 0) body.duration_seconds = Math.trunc(dur);
        if (siteId) body.site_id = siteId;
        req = { method: "POST", url: `${base}/v1/content`, body };
      } else if (resource === "content" && operation === "getStatus") {
        const id = requireNonEmpty(this.getNodeParameter("orderId", i), "orderId");
        req = { method: "GET", url: `${base}/v1/content/${encodeURIComponent(id)}` };
      } else if (resource === "audit" && operation === "create") {
        const body = { max_pages: 1, idempotency_key: makeIdem("n8n_audit") };
        const siteId = String(this.getNodeParameter("siteId", i, "") || "").trim();
        const url = String(this.getNodeParameter("url", i, "") || "").trim();
        if (siteId) {
          body.site_id = siteId;
        } else if (url) {
          body.url = url;
        } else {
          throw new Error("Either siteId or url is required for audit/create");
        }
        req = { method: "POST", url: `${base}/v1/audits`, body };
      } else if (resource === "audit" && operation === "getStatus") {
        const id = requireNonEmpty(this.getNodeParameter("auditId", i), "auditId");
        req = { method: "GET", url: `${base}/v1/audits/${encodeURIComponent(id)}?include_issues=true` };
      } else if (resource === "site" && operation === "listSites") {
        req = { method: "GET", url: `${base}/v1/sites` };
      } else if (resource === "site" && operation === "listDecisions") {
        const siteId = String(this.getNodeParameter("siteId", i) || "").trim();
        if (!siteId) throw new Error("siteId is required for site/listDecisions");
        req = { method: "GET", url: `${base}/v1/sites/${encodeURIComponent(siteId)}/decisions?limit=20` };
      } else if (resource === "site" && operation === "pageDraft") {
        const siteId = String(this.getNodeParameter("siteId", i) || "").trim();
        if (!siteId) throw new Error("siteId is required for site/pageDraft");
        req = {
          method: "POST",
          url: `${base}/v1/sites/${encodeURIComponent(siteId)}/page-draft`,
          body: {
            target_path: this.getNodeParameter("targetPath", i, "/"),
            idempotency_key: makeIdem("n8n_draft"),
          },
        };
      } else {
        throw new Error(`Unsupported resource/operation: ${resource}/${operation}`);
      }

      const res = await this.helpers.httpRequest({ ...req, headers, json: true });
      returnData.push({ json: res?.data ?? res, pairedItem: { item: i } });
    }
    return [returnData];
  }
}

module.exports = { ShowInAi };
