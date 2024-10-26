import { createService } from "./service.js";
import express from "express";
const service = await createService();
const host = express();
host.get("/", (_q, r) => r.redirect("/apps/safescan-api/"));
host.use("/apps/safescan-api", service.app);
const server = host.listen(Number(process.env.PORT ?? 4034), "0.0.0.0", () =>
  console.log("safescan-api listening"),
);
process.once("SIGTERM", () => {
  server.close();
  void service.dispose();
});
