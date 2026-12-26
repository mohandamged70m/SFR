/**
 * MCP server skeleton (SPEC §9, stdio).
 * Calls the web app's API only — never Google or the database directly.
 * Every tool currently returns a clear "not implemented" error.
 * Logs go to stderr only: stdout carries the MCP protocol.
 */
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { pathToFileURL } from "node:url";
import * as z from "zod/v4";

const notImplemented = (tool: string) => ({
  content: [{ type: "text" as const, text: `Tool "${tool}" is not implemented yet.` }],
  isError: true,
});

export function createServer(): McpServer {
  const server = new McpServer({ name: "site-fix-report", version: "0.1.0" });

  server.registerTool(
    "audit_page",
    {
      description: "Run a PageSpeed scan (3 runs) for one page of a report.",
      inputSchema: z.object({
        reportId: z.uuid(),
        pageLabel: z.string().min(1),
        url: z.url(),
        permissionConfirmed: z.literal(true),
      }),
    },
    async () => notImplemented("audit_page"),
  );

  server.registerTool(
    "compare_runs",
    {
      description: "Compare the first and latest successful scans of a page.",
      inputSchema: z.object({
        reportId: z.uuid(),
        pageLabel: z.string().min(1),
      }),
    },
    async () => notImplemented("compare_runs"),
  );

  server.registerTool(
    "get_report",
    {
      description: "Get the summary and link for a report by slug.",
      inputSchema: z.object({
        slug: z.string().min(1),
      }),
    },
    async () => notImplemented("get_report"),
  );

  return server;
}

const isMain =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  console.error("site-fix-report MCP server starting (stdio)…");
  serveStdio(createServer);
}
