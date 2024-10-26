import express, { type Express } from "express";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
export function mountStatic(app: Express, root: string) {
  const dir = path.join(root, "web-export");
  app.disable("x-powered-by");
