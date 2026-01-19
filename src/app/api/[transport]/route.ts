import { createMcpHandler, withMcpAuth } from "mcp-handler";
import { registerTools } from "@/lib/mcp/tools";
import { validateBearerToken, extractBearerToken } from "@/lib/mcp/auth";

// Vercel configuration
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Create the MCP handler
const mcpHandler = createMcpHandler(
  (server) => {
    // Register our tools
    registerTools(server);
  },
  {
    serverInfo: {
      name: "mbta-worcester-line",
      version: "1.0.0",
    },
  },
  {
    basePath: "/api",
    maxDuration: 60,
    verboseLogs: process.env.NODE_ENV === "development",
  }
);

// Wrap with authentication
const handler = withMcpAuth(
  mcpHandler,
  async (req) => {
    const authHeader = req.headers.get("authorization");
    const token = extractBearerToken(authHeader);
    const result = validateBearerToken(token);

    if (!result) {
      return undefined; // Auth failed
    }

    // Return AuthInfo compatible object
    return {
      token: token || "",
      clientId: result.clientId,
      scopes: ["read"],
    };
  },
  {
    required: !!process.env.MCP_API_KEY, // Only require auth if MCP_API_KEY is set
  }
);

export { handler as GET, handler as POST, handler as DELETE };
