import { createReadStream } from "node:fs";
import { realpath, stat } from "node:fs/promises";
import { execFile } from "node:child_process";
import { createServer } from "node:http";
import { dirname, extname, resolve } from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { createDevelopedRollFolders, defaultStatus, defaultTargetDir } from "../tools/create-developed-roll-folders.mjs";

const rootDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
const execFileAsync = promisify(execFile);

const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";
const maxJsonBodyBytes = 8 * 1024 * 1024;

const mimeTypes = {
  ".avif": "image/avif",
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".woff2": "font/woff2"
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", `http://${request.headers.host || `${host}:${port}`}`);
    if (request.method === "POST" && request.headers.origin && request.headers.origin !== url.origin) {
      sendJson(response, 403, { error: "Öffne den Rollordner-Dienst lokal." });
      return;
    }

    if (request.method === "GET" && url.pathname === "/api/roll-folders/defaults") {
      sendJson(response, 200, {
        targetDir: defaultTargetDir,
        status: defaultStatus
      });
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/roll-folders/preview") {
      await handleRollFolders(request, response, true);
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/roll-folders/create") {
      await handleRollFolders(request, response, false);
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/roll-folders/choose-target") {
      await handleChooseRollFolder(request, response);
      return;
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      sendJson(response, 405, { error: "Method not allowed" });
      return;
    }

    await serveStatic(url.pathname, request.method === "HEAD", response);
  } catch (error) {
    sendJson(response, 500, { error: error.message || "Server error" });
  }
});

server.listen(port, host, () => {
  console.log(`FilmGuide Rollordner läuft auf http://${host}:${server.address().port}/roll-folders.html`);
});

async function serveStatic(pathname, headOnly, response) {
  const decoded = decodeURIComponent(pathname);
  const rel = decoded === '/' ? 'index.html' : decoded.slice(1);
  const dateien = ['index.html', 'roll-folders.html', 'icon.png', 'data/films.json', 'data/ausruestung.json', 'data/ausruestung-zuordnung.json', 'fonts/filmguide.css'];
  if (!dateien.includes(rel) && !/^img\/(?:filme|ausruestung)\/[a-z0-9_-]+\.(?:jpg|jpeg|png)$/.test(rel) && !/^fonts\/[a-zA-Z0-9_-]+\.woff2$/.test(rel)) {
    sendJson(response, 404, { error: 'Datei fehlt.' });
    return;
  }
  const filePath = resolve(rootDir, rel);
  const finalStat = await stat(filePath).catch(() => null);
  if (!finalStat?.isFile() || await realpath(filePath) !== filePath) {
    sendJson(response, 404, { error: 'Datei fehlt.' });
    return;
  }
  response.writeHead(200, {
    'Content-Length': finalStat.size,
    'Content-Type': mimeTypes[extname(filePath)],
    'X-Content-Type-Options': 'nosniff'
  });
  if (headOnly) response.end();
  else createReadStream(filePath).pipe(response);
}

async function handleRollFolders(request, response, dryRun) {
  const body = await readJsonBody(request);
  const result = await createDevelopedRollFolders({
    targetDir: clean(body.targetDir) || defaultTargetDir,
    userEmail: clean(body.userEmail),
    status: clean(body.status) || defaultStatus,
    dryRun
  });
  sendJson(response, 200, result);
}

async function handleChooseRollFolder(request, response) {
  if (process.platform !== "darwin") {
    sendJson(response, 501, { error: "Ordnerauswahl ist aktuell nur auf macOS verfügbar." });
    return;
  }

  const body = await readJsonBody(request);
  const currentTarget = clean(body.targetDir) || defaultTargetDir;
  const startDir = await getExistingFolder(currentTarget);
  const script = [
    `set startFolder to POSIX file "${escapeAppleScriptString(startDir)}"`,
    'POSIX path of (choose folder with prompt "FilmGuide Zielordner wählen" default location startFolder)'
  ].join("\n");

  try {
    const { stdout } = await execFileAsync("osascript", ["-e", script], { timeout: 120000 });
    sendJson(response, 200, {
      cancelled: false,
      targetDir: stdout.trim().replace(/\/$/, "") || currentTarget
    });
  } catch (error) {
    if (error.code === 1 && String(error.stderr || error.message || "").includes("-128")) {
      sendJson(response, 200, {
        cancelled: true,
        targetDir: currentTarget
      });
      return;
    }

    throw error;
  }
}

async function getExistingFolder(targetDir) {
  const targetStat = await stat(targetDir).catch(() => null);
  if (targetStat?.isDirectory()) return targetDir;

  const parentDir = dirname(targetDir);
  const parentStat = await stat(parentDir).catch(() => null);
  return parentStat?.isDirectory() ? parentDir : "/";
}

function escapeAppleScriptString(value) {
  return String(value || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

async function readJsonBody(request) {
  const chunks = [];
  let size = 0;

  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxJsonBodyBytes) throw new Error("Request body too large");
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function sendJson(response, statusCode, payload) {
  const body = JSON.stringify(payload);
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  response.end(body);
}

function clean(value) {
  return String(value || "").trim();
}
