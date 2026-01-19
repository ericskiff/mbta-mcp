/**
 * Simple bearer token authentication for "friends only" access
 */

export interface AuthResult {
  authenticated: boolean;
  clientId: string;
}

/**
 * Validates a bearer token against the MCP_API_KEY environment variable.
 * Returns null if authentication fails.
 */
export function validateBearerToken(token: string | undefined): AuthResult | null {
  const expectedToken = process.env.MCP_API_KEY;

  // If no MCP_API_KEY is configured, allow anonymous access (for local dev)
  if (!expectedToken) {
    console.warn("MCP_API_KEY not configured - authentication disabled");
    return { authenticated: false, clientId: "anonymous" };
  }

  // Reject if no token provided
  if (!token) {
    return null;
  }

  // Reject if token doesn't match
  if (token !== expectedToken) {
    return null;
  }

  return {
    authenticated: true,
    clientId: "authorized-user",
  };
}

/**
 * Extracts bearer token from Authorization header.
 * Handles "Bearer <token>" format.
 */
export function extractBearerToken(authHeader: string | null): string | undefined {
  if (!authHeader) {
    return undefined;
  }

  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }

  return undefined;
}
