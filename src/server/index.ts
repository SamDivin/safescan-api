import { createService } from "./service.js";
import express from "express";
const service = await createService();
const host = express();
host.get("/", (_q, r) => r.redirect("/apps/safescan-api/"));
host.use("/apps/safescan-api", service.app);
