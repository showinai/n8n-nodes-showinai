"use strict";

class ShowInAiApi {
  constructor() {
    this.name = "showInAiApi";
    this.displayName = "ShowInAI API";
    this.documentationUrl = "https://www.showinai.com/help/mcp-api-setup/#api";
    this.properties = [
      {
        displayName: "API Key",
        name: "apiKey",
        type: "string",
        typeOptions: { password: true },
        default: "",
        required: true,
        description: "Workspace API Key created in ShowInAI -> Brand & API",
      },
      {
        displayName: "API Base URL",
        name: "baseUrl",
        type: "string",
        default: "https://api.showinai.com",
        required: true,
      },
    ];
    this.authenticate = {
      type: "generic",
      properties: {
        headers: {
          Authorization: "=Bearer {{$credentials.apiKey}}",
        },
      },
    };
    this.test = {
      request: {
        baseURL: "={{$credentials.baseUrl}}",
        url: "/v1/sites",
        method: "GET",
      },
    };
  }
}

module.exports = { ShowInAiApi };
