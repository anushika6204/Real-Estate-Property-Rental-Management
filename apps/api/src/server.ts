import { app } from "./app.js";

const port = Number(process.env.PORT || 4000);
const server = app.listen(port, () => console.log(`PropertySphere API listening on ${port}`));

const shutdown = (signal: string) => {
  console.log(`Received ${signal}; shutting down gracefully`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
