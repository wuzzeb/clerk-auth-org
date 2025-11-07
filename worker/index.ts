import { createClerkClient } from "@clerk/backend";

const client = createClerkClient({
  // not needed, because only using authenticateRequest
  secretKey: import.meta.env.VITE_CLERK_SECRET_KEY,
  jwtKey: import.meta.env.VITE_CLERK_JWT_KEY,
  publishableKey: import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
});

export default {
  async fetch(req) {
    console.log("Request to " + req.url);

    if (req.method !== "GET") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    var url = new URL(req.url);

    // path must be /api/websocket/{clerkOrgId}
    if (!url.pathname.startsWith("/api/websocket/")) {
      return new Response("Not Found", { status: 404 });
    }

    const parts = url.pathname.split("/");
    if (parts.length !== 4 || !parts[3]) {
      return new Response("Not Found", { status: 404 });
    }
    const clerkOrgId = parts[3];

    if (req.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("Expected WebSocket Upgrade", { status: 400 });
    }

    const token = await client.authenticateRequest(req, {
      organizationSyncOptions: {
        organizationPatterns: ["/api/websocket/:id"],
      },
    });

    if (!token.isAuthenticated) {
      return new Response("Unauthorized", { status: 401 });
    }

    const auth = await token.toAuth();

    if (auth.orgId !== clerkOrgId) {
      return new Response("Forbidden", { status: 403 });
    }

    const { 0: clientWs, 1: serverWs } = new WebSocketPair();

    serverWs.accept();

    serverWs.addEventListener("message", (event) => {
      // Echo the message back to the client, then close
      serverWs.send(`Echo: ${event.data}`);
      serverWs.close();
    });

    return new Response(null, { status: 101, webSocket: clientWs });
  },
} satisfies ExportedHandler<Env>;
