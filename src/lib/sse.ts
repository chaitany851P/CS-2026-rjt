export interface SSEMessage {
  event: string;
  data: any;
}

export function formatSSE(event: string, data: any): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export class SSESender {
  private writer: WritableStreamDefaultWriter<Uint8Array>;
  private encoder = new TextEncoder();

  constructor(writer: WritableStreamDefaultWriter<Uint8Array>) {
    this.writer = writer;
  }

  async send(event: string, data: any) {
    try {
      const formatted = formatSSE(event, data);
      await this.writer.write(this.encoder.encode(formatted));
    } catch (err) {
      console.error("Error writing to SSE stream:", err);
    }
  }

  async close() {
    try {
      await this.writer.close();
    } catch (err) {
      console.error("Error closing SSE stream:", err);
    }
  }
}
