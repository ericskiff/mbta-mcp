import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  getDeparturesTool,
  getDeparturesSchema,
  handleGetDepartures,
} from "./get-departures";

/**
 * Registers all MCP tools with the server
 */
export function registerTools(server: McpServer) {
  server.registerTool(
    getDeparturesTool.name,
    {
      description: getDeparturesTool.description,
      inputSchema: getDeparturesSchema.shape,
    },
    async (input) => {
      const parsed = getDeparturesSchema.parse(input);
      return handleGetDepartures(parsed);
    },
  );
}
