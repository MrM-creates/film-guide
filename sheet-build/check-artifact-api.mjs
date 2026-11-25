import { SpreadsheetFile, FileBlob } from "@oai/artifact-tool";

const input = await FileBlob.load("/tmp/film_stock_guide.xlsx");
const workbook = await SpreadsheetFile.importXlsx(input);
const help = await workbook.help("range.format");
console.log(help);
