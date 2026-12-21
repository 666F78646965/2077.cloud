import { DurableObject } from "cloudflare:workers";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.headers.get("Upgrade") !== "websocket") return new Response("Upgrade required", { status: 426 });
    const origin = request.headers.get("Origin");
    if (!origin || new URL(origin).host !== url.host) return new Response("Forbidden", { status: 403 });
    return env.ROOM.get(env.ROOM.idFromName("main")).fetch(request);
  }
};

export class ChatRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }

  async fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ times: [] });
    server.send(JSON.stringify({ type: "history", items: (await this.ctx.storage.get("history")) || [] }));
    this.broadcastCount();
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > 2000) return;
    let data;
    try { data = JSON.parse(raw); } catch { return; }
    const name = String(data?.name || "").trim().slice(0, 24) || "Guest";
    const text = String(data?.text || "").trim().slice(0, 300);
    if (!text) return;

    const now = Date.now();
    const times = ws.deserializeAttachment().times.filter(t => now - t < 5000);
    if (times.length >= 5) return;
    ws.serializeAttachment({ times: [...times, now] });

    const item = { name, text, at: now };
    const history = (await this.ctx.storage.get("history")) || [];
    history.push(item);
    await this.ctx.storage.put("history", history.slice(-50));
    this.broadcast({ type: "message", item });
  }

  webSocketClose(ws) {
    try { ws.close(); } catch {}
    this.broadcastCount(ws);
  }

  webSocketError(ws) {
    this.broadcastCount(ws);
  }

  broadcastCount(leaving) {
    const count = this.ctx.getWebSockets().filter(s => s !== leaving).length;
    this.broadcast({ type: "count", count }, leaving);
  }

  broadcast(payload, skip) {
    const message = JSON.stringify(payload);
    for (const socket of this.ctx.getWebSockets()) {
      if (socket === skip) continue;
      try { socket.send(message); } catch {}
    }
  }
}
