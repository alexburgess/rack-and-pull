import { createConfig } from "./config";
import { AppDatabase } from "./database";
import { GoogleClient } from "./integrations/google";
import { SquareClient } from "./integrations/square";
import { createApp } from "./app";
import { SyncService } from "./services/sync-service";

const config = createConfig();
const db = new AppDatabase(config.databasePath);
const square = new SquareClient(config, db);
const google = new GoogleClient(config, db);
const syncService = new SyncService(db, square, google, config);
const app = createApp({ config, db, square, google, syncService });

syncService.startBackgroundJobs();

const server = Bun.serve({
  port: config.port,
  idleTimeout: 120,
  fetch: app.fetch,
});

console.log(`Rack & Pull listening on ${config.appUrl} (port ${config.port})`);

process.on("SIGINT", () => {
  db.close();
  server.stop();
  process.exit(0);
});

process.on("SIGTERM", () => {
  db.close();
  server.stop();
  process.exit(0);
});
