import { readFileSync } from "fs";

const lines = readFileSync(
  "C:/Users/Preethi Ande/.bob/playground/.bob/tmp/office-dumps/ApexLens_Global_Sports_Car_Analytics_Dataset-60c1f5d8/data.txt",
  "utf8"
).trim().split("\n");

const records = [];
let colMap = {};

for (const line of lines) {
  if (!line.trim() || line.startsWith("===")) continue;
  const bracketEnd = line.indexOf("]");
  if (bracketEnd === -1) continue;
  const cellPart = line.slice(bracketEnd + 2); // skip "] "
  const rowMatch = line.match(/Raw_Unstructured_Data\/row\[(\d+)\]/);
  if (!rowMatch) continue;
  const rowNum = parseInt(rowMatch[1]);

  const record = {};
  for (const cell of cellPart.split("\t")) {
    const eqIdx = cell.indexOf("=");
    if (eqIdx === -1) continue;
    const key = cell.slice(0, eqIdx).trim();
    const val = cell.slice(eqIdx + 1).trim();
    const col = key.replace(/\d+$/, "");
    record[col] = val;
  }

  if (rowNum === 1) {
    colMap = { ...record };
    continue;
  }

  records.push({ rowNum, ...record });
}

console.log("Column map:", colMap);
console.log("First 3 records:");
records.slice(0, 3).forEach(r => {
  console.log("  record_id (A):", r["A"], "brand (B):", r["B"], "model (C):", r["C"]);
});

const recordIds = records.map(r => r["A"]).filter(Boolean);
console.log("\nTotal records:", records.length);
console.log("Non-empty record IDs:", recordIds.length);
const uniqueIds = new Set(recordIds);
console.log("Unique record IDs:", uniqueIds.size);
console.log("Duplicate record IDs (extra occurrences):", recordIds.length - uniqueIds.size);

// Check missing for A
const missingA = records.filter(r => !r["A"] || r["A"] === "").length;
console.log("Missing record_id (A) count:", missingA);

// Check missing for S (quoted_text_or_reply)
const missingS = records.filter(r => !r["S"] || r["S"] === "").length;
console.log("Missing quoted_text_or_reply (S) count:", missingS);

// All column missing counts
const letters = "ABCDEFGHIJKLMNOPQRSTUVWX".split("");
let totalMissing = 0;
for (const letter of letters) {
  const miss = records.filter(r => !r[letter] || r[letter] === "").length;
  if (miss > 0) {
    console.log(`  Missing ${colMap[letter] || letter}: ${miss}`);
    totalMissing += miss;
  }
}
console.log("Total missing values:", totalMissing);
