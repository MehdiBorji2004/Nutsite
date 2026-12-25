import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(currentDir, "..");

const source = path.join(projectDir, "dist");
const destination = path.resolve(projectDir, "../panel");

await mkdir(destination, { recursive: true });

await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });

await cp(source, destination, { recursive: true });

console.log("Build files copied successfully to Django panel folder.");
