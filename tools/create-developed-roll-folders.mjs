#!/usr/bin/env node

import { mkdir, readFile, stat } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const rootDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
const defaultStatus = "Entwickelt";
const defaultTargetDir = "/Volumes/Fotos/analog photography";

export { createDevelopedRollFolders, defaultStatus, defaultTargetDir };

if (isCliRun()) {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    printHelp();
    process.exit(0);
  }

  const rl = createInterface({ input, output });

  try {
    const targetDir = await getOption(args, rl, "target", "FILMGUIDE_SCAN_FOLDER", "Zielordner auf der SSD", defaultTargetDir);
    const userEmail = await getOption(args, rl, "email", "FILMGUIDE_USER_EMAIL", "FilmGuide Profil-E-Mail");
    const result = await createDevelopedRollFolders({
      targetDir,
      userEmail,
      apiUrl: args.apiUrl || process.env.FILMGUIDE_ROLLS_API_URL || await readRollsApiUrlFromIndex(),
      status: args.status || process.env.FILMGUIDE_ROLL_STATUS || defaultStatus,
      dryRun: Boolean(args.dryRun)
    });

    printResult(result);
  } finally {
    rl.close();
  }
}

async function createDevelopedRollFolders(options = {}) {
  const targetDir = resolve(String(options.targetDir || defaultTargetDir).trim());
  const userEmail = String(options.userEmail || "").trim();
  const apiUrl = String(options.apiUrl || await readRollsApiUrlFromIndex()).trim();
  const status = String(options.status || defaultStatus).trim();
  const dryRun = Boolean(options.dryRun);

  if (!userEmail) throw new Error("FilmGuide Profil-E-Mail fehlt.");
  if (!apiUrl) {
    throw new Error("Keine Rolls API URL gefunden. Setze FILMGUIDE_ROLLS_API_URL oder trage ROLLS_API_URL in index.html ein.");
  }

  const messages = [];
  await ensureTargetDir(targetDir, dryRun, messages);

  const rolls = await fetchRolls(apiUrl, userEmail);
  const developedRolls = rolls
    .filter(roll => String(roll.status || "").trim() === status)
    .filter(roll => String(roll.name || "").trim());

  let created = 0;
  let existing = 0;
  let skipped = 0;
  const items = [];

  for (const roll of developedRolls) {
    const folderName = getRollFolderName(roll);
    if (!folderName) {
      skipped += 1;
      items.push({
        status: "skipped",
        rollName: String(roll.name || ""),
        rollId: roll.id || "",
        message: `Übersprungen: Rolle ohne gültigen Ordnernamen (${roll.id || "ohne ID"})`
      });
      continue;
    }

    const folderPath = resolve(targetDir, folderName);
    if (!folderPath.startsWith(`${targetDir}/`) && folderPath !== targetDir) {
      skipped += 1;
      items.push({
        status: "skipped",
        rollName: String(roll.name || ""),
        rollId: roll.id || "",
        folderPath,
        message: `Übersprungen: Ungültiger Ordnername "${roll.name}"`
      });
      continue;
    }

    const folderStat = await stat(folderPath).catch(() => null);
    if (folderStat?.isDirectory()) {
      existing += 1;
      items.push({
        status: "existing",
        rollName: String(roll.name || ""),
        rollId: roll.id || "",
        folderPath,
        message: `Schon vorhanden: ${folderPath}`
      });
      continue;
    }

    if (dryRun) {
      created += 1;
      items.push({
        status: "planned",
        rollName: String(roll.name || ""),
        rollId: roll.id || "",
        folderPath,
        message: `Würde erstellen: ${folderPath}`
      });
      continue;
    }

    await mkdir(folderPath, { recursive: true });
    created += 1;
    items.push({
      status: "created",
      rollName: String(roll.name || ""),
      rollId: roll.id || "",
      folderPath,
      message: `Erstellt: ${folderPath}`
    });
  }

  const action = dryRun ? "geplant" : "erstellt";
  return {
    targetDir,
    userEmail,
    status,
    dryRun,
    totalRolls: rolls.length,
    matchingRolls: developedRolls.length,
    summary: { created, existing, skipped },
    items,
    messages,
    finalMessage: developedRolls.length
      ? `Fertig: ${created} ${action}, ${existing} vorhanden, ${skipped} übersprungen.`
      : `Keine Rollen mit Status "${status}" gefunden.`
  };
}

async function getOption(args, rl, argName, envName, promptLabel, defaultValue = "") {
  const value = args[argName] || process.env[envName];
  if (value) return String(value).trim();
  if (defaultValue && !input.isTTY) return defaultValue;

  const defaultHint = defaultValue ? ` [${defaultValue}]` : "";
  const answer = await rl.question(`${promptLabel}${defaultHint}: `);
  const trimmedAnswer = answer.trim();
  if (trimmedAnswer) return trimmedAnswer;
  if (defaultValue) return defaultValue;
  throw new Error(`${promptLabel} fehlt.`);
}

async function fetchRolls(apiUrl, userEmail) {
  const url = new URL(apiUrl);
  url.searchParams.set("action", "list");
  url.searchParams.set("userEmail", userEmail);
  url.searchParams.set("ts", String(Date.now()));

  const response = await fetch(url);
  if (!response.ok) throw new Error(`Rollensync konnte nicht gelesen werden: HTTP ${response.status}`);

  const payload = await response.json();
  return Array.isArray(payload) ? payload : (payload.rolls || []);
}

async function ensureTargetDir(targetDir, dryRun, messages = []) {
  const targetStat = await stat(targetDir).catch(() => null);
  if (targetStat?.isDirectory()) return;
  if (targetStat) throw new Error(`Zielordner existiert, ist aber kein Ordner: ${targetDir}`);

  const parentDir = dirname(targetDir);
  const parentStat = await stat(parentDir).catch(() => null);
  if (!parentStat?.isDirectory()) {
    throw new Error(`Parent-Ordner existiert nicht. Ist die SSD gemountet? ${parentDir}`);
  }

  if (dryRun) {
    messages.push(`Würde Zielordner erstellen: ${targetDir}`);
    return;
  }

  await mkdir(targetDir, { recursive: true });
  messages.push(`Zielordner erstellt: ${targetDir}`);
}

async function readRollsApiUrlFromIndex() {
  const indexHtml = await readFile(resolve(rootDir, "index.html"), "utf8").catch(() => "");
  const match = indexHtml.match(/const\s+ROLLS_API_URL\s*=\s*['"]([^'"]+)['"]/);
  return match ? match[1] : "";
}

function getRollFolderName(roll) {
  const rollName = String(roll.name || "").trim();
  const rollCode = getRollCode(roll);
  const folderName = rollCode && !rollName.endsWith(`_${rollCode}`)
    ? `${rollName}_${rollCode}`
    : rollName;

  return folderName
    .trim()
    .replace(/\//g, "-")
    .replace(/\0/g, "");
}

function getRollCode(roll) {
  return String(roll.rollCode || roll["Roll ID"] || roll["Roll-ID"] || roll["Rollen-ID"] || "").trim();
}

function parseArgs(rawArgs) {
  const parsed = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const arg = rawArgs[index];
    if (arg === "--help" || arg === "-h") parsed.help = true;
    else if (arg === "--dry-run") parsed.dryRun = true;
    else if (arg === "--target") parsed.target = rawArgs[++index];
    else if (arg === "--email") parsed.email = rawArgs[++index];
    else if (arg === "--api-url") parsed.apiUrl = rawArgs[++index];
    else if (arg === "--status") parsed.status = rawArgs[++index];
  }
  return parsed;
}

function printHelp() {
  console.log(`
FilmGuide Ordner-Sync

Erstellt für alle Rollen mit Status "${defaultStatus}" einen Ordner im angegebenen Zielordner.

Aufruf:
  npm run rolls:create-folders -- --email "DEINE-PROFIL-ADRESSE"

Mit anderem Zielordner:
  npm run rolls:create-folders -- --target "/Volumes/SSD/Film Scans" --email "DEINE-PROFIL-ADRESSE"

Optionen:
  --target   Zielordner auf der SSD, Standard: ${defaultTargetDir}
  --email    FilmGuide Profil-E-Mail
  --dry-run  Nur anzeigen, nichts erstellen
  --status   Anderen Rollenstatus verwenden
  --api-url  Rolls API URL überschreiben
`);
}

function printResult(result) {
  result.messages.forEach(message => console.log(message));
  result.items.forEach(item => console.log(item.message));
  console.log(result.finalMessage);
}

function isCliRun() {
  return process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
}
