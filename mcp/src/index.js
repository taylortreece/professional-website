import { McpServer } from "@modelcontextprotocol/server";
import { McpServer as LegacyMcpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createMcpHandler } from "agents/mcp/server";
import { createLegacyMcpHandler } from "agents/mcp";

import { registerTools } from "./tools.js";

/**
 * Two lanes, same tools.
 *
 *   /mcp         stateless, MCP 2026-07-28. Modern clients.
 *   /mcp-legacy  session transport via WorkerTransport. Older clients that
 *                still open a long-lived GET for the SSE stream, which the
 *                stateless lane answers with 405.
 *
 * MCP Inspector v2.x is currently in the second category.
 */

// SDK v2 factory. A fresh server per request, per the stateless model.
function createServer() {
  return registerTools(
    new McpServer({ name: "taylor-treece", version: "1.0.0" })
  );
}

// SDK v1 server for the legacy lane.
function createLegacyServer() {
  return registerTools(
    new LegacyMcpServer({ name: "taylor-treece", version: "1.0.0" })
  );
}

const statelessHandler = createMcpHandler(createServer);

const LANDING = `MCP server for taylortreece.dev

Endpoints
  /mcp          Streamable HTTP, stateless (MCP 2026-07-28)
  /mcp-legacy   Streamable HTTP with session transport, for older clients

Tools
  search_writing       search the Field Notes blog
  get_experience       roles, dates, and what was built
  get_project_detail   the story behind a specific project

Source: https://taylortreece.dev
`;

export default {
  fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/") {
      return new Response(LANDING, {
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }

    if (url.pathname === "/mcp-legacy") {
      // A fresh v1 server per request. One server cannot reconnect to
      // several transports, so this must not be hoisted to module scope.
      return createLegacyMcpHandler(createLegacyServer(), {
        route: "/mcp-legacy",
      })(request, env, ctx);
    }

    return statelessHandler(request, env, ctx);
  },
};