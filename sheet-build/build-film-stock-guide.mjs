import fs from "node:fs/promises";
import path from "node:path";
import { FileBlob, SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const inputPath = "/tmp/film_stock_guide.xlsx";
const outputDir = "/Volumes/Interne SSD/Own Apps/FilmGuide/outputs";
const outputPath = path.join(outputDir, "Film_Stock_Guide_clean_no_validation.xlsx");

const EINSATZ = [
  "Action",
  "Experimental",
  "Landscape",
  "Low Light",
  "Neon",
  "Night",
  "Portrait",
  "Reportage",
  "Snapshot",
  "Street",
  "Studio",
  "Sunny",
  "Travel",
  "Wedding",
];

const FORMATE = ["135", "120", "4x5", "8x10", "Instax"];

function cleanMultiValue(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/^"+|"+$/g, "")
    .split(",")
    .map((part) => part.trim().replace(/^"+|"+$/g, ""))
    .filter(Boolean)
    .join(", ");
}

function cleanFormats(value) {
  return cleanMultiValue(value)
    .split(",")
    .map((part) => {
      const normalized = part.trim().toLowerCase();
      if (["35mm", "35", "135mm"].includes(normalized)) return "135";
      if (normalized === "120mm") return "120";
      if (["sheet", "large format"].includes(normalized)) return "4x5";
      return part.trim();
    })
    .filter(Boolean)
    .filter((part, index, all) => all.indexOf(part) === index)
    .join(", ");
}

function filterDataRows(values) {
  return values.filter((row, index) => index === 0 || Boolean(row[0]));
}

const sourceBlob = await FileBlob.load(inputPath);
const source = await SpreadsheetFile.importXlsx(sourceBlob);
const sourceFilms = source.worksheets.getItem("Tabellenblatt1");
const sourceRolls = source.worksheets.getItem("Rolls");

const filmRows = filterDataRows(sourceFilms.getRange("A1:Q1000").values).map((row, index) => {
  const normalized = row.slice(0, 17);
  while (normalized.length < 17) normalized.push("");
  if (index > 0) {
    normalized[6] = cleanMultiValue(normalized[6]);
    normalized[7] = cleanFormats(normalized[7]);
  }
  return normalized;
});

const rollRows = filterDataRows(sourceRolls.getRange("A1:O1000").values).map((row) => {
  const normalized = row.slice(0, 15);
  while (normalized.length < 15) normalized.push("");
  return normalized;
});

const workbook = Workbook.create();
const films = workbook.worksheets.getOrAdd("Films", { renameFirstIfOnlyNewSpreadsheet: true });
const rolls = workbook.worksheets.add("Rolls");
const lists = workbook.worksheets.add("Listen");

films.getRange(`A1:Q${filmRows.length}`).values = filmRows;
rolls.getRange(`A1:O${rollRows.length}`).values = rollRows;
lists.getRange(`A1:B${Math.max(EINSATZ.length, FORMATE.length) + 1}`).values = [
  ["Einsatz", "Formate"],
  ...Array.from({ length: Math.max(EINSATZ.length, FORMATE.length) }, (_, index) => [
    EINSATZ[index] || "",
    FORMATE[index] || "",
  ]),
];

for (const sheet of [films, rolls, lists]) {
  sheet.freezePanes.freezeRows(1);
  const used = sheet.getUsedRange();
  used.format = {
    font: { name: "Arial", size: 10, color: "#111827" },
    verticalAlignment: "top",
    wrapText: true,
  };
  used.format.autofitColumns();
  used.format.autofitRows();
}

films.getRange("A1:Q1").format = {
  fill: "#E5E7EB",
  font: { name: "Arial", size: 10, bold: true, color: "#111827" },
  verticalAlignment: "middle",
  wrapText: true,
};
rolls.getRange("A1:O1").format = {
  fill: "#E5E7EB",
  font: { name: "Arial", size: 10, bold: true, color: "#111827" },
  verticalAlignment: "middle",
  wrapText: true,
};
lists.getRange("A1:B1").format = {
  fill: "#E5E7EB",
  font: { name: "Arial", size: 10, bold: true, color: "#111827" },
};

await workbook.inspect({
  kind: "table",
  range: "Films!A1:H18",
  include: "values",
  tableMaxRows: 20,
  tableMaxCols: 8,
});

await workbook.render({ sheetName: "Films", range: "A1:Q18", scale: 1 });
await workbook.render({ sheetName: "Listen", range: "A1:B16", scale: 1 });

await fs.mkdir(outputDir, { recursive: true });
const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);
console.log(outputPath);
