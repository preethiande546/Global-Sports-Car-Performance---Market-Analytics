import { readFileSync } from "fs";

const lines = readFileSync(
  "C:/Users/Preethi Ande/.bob/playground/.bob/tmp/office-dumps/ApexLens_Global_Sports_Car_Analytics_Dataset-60c1f5d8/data.txt",
  "utf8"
).trim().split("\n");

// --- parse ---
const records = [];
let colMap = {};

for (const line of lines) {
  if (!line.trim() || line.startsWith("===")) continue;
  const tabIdx = line.indexOf("\t");
  if (tabIdx === -1) continue;
  const header = line.slice(0, tabIdx);
  const cellPart = line.slice(tabIdx + 1);
  const rowMatch = header.match(/Raw_Unstructured_Data\/row\[(\d+)\]/);
  if (!rowMatch) continue;
  const rowNum = parseInt(rowMatch[1]);

  const record = {};
  for (const cell of cellPart.split("\t")) {
    const eqIdx = cell.indexOf("=");
    if (eqIdx === -1) continue;
    const key = cell.slice(0, eqIdx);
    const val = cell.slice(eqIdx + 1).trim();
    const col = key.replace(/\d+$/, "");
    record[col] = val;
  }

  if (rowNum === 1) {
    colMap = { ...record };
    continue;
  }

  records.push(record);
}

// Map column letters
// A=record_id, B=brand_mentioned, C=model_mentioned, D=country_of_origin
// E=model_year_mentioned, F=post_date, G=platform_type, H=author_alias
// I=author_location, J=language, K=powertrain_mentioned, L=main_topic
// M=sentiment_label_simulated, N=engagement_likes, O=engagement_comments
// P=engagement_shares, Q=headline_or_title, R=raw_text_unstructured
// S=quoted_text_or_reply, T=mentioned_competitor, U=use_case
// V=issue_or_praise_excerpt, W=source_reference, X=data_status

const totalRecords = records.length;
const totalCols = Object.keys(colMap).length;

// Unique values
const brands = new Set(records.map(r => r["B"]).filter(Boolean));
const models = new Set(records.map(r => r["C"]).filter(Boolean));
const countries = new Set(records.map(r => r["D"]).filter(Boolean));
const years = new Set(records.map(r => r["E"]).filter(Boolean));

// Missing values per column
const colNames = { A:"record_id", B:"brand_mentioned", C:"model_mentioned",
  D:"country_of_origin", E:"model_year_mentioned", F:"post_date", G:"platform_type",
  H:"author_alias", I:"author_location", J:"language", K:"powertrain_mentioned",
  L:"main_topic", M:"sentiment_label_simulated", N:"engagement_likes",
  O:"engagement_comments", P:"engagement_shares", Q:"headline_or_title",
  R:"raw_text_unstructured", S:"quoted_text_or_reply", T:"mentioned_competitor",
  U:"use_case", V:"issue_or_praise_excerpt", W:"source_reference", X:"data_status" };

const missingPerCol = {};
let totalMissing = 0;
for (const [letter, name] of Object.entries(colNames)) {
  const missing = records.filter(r => !r[letter] || r[letter] === "").length;
  missingPerCol[name] = missing;
  totalMissing += missing;
}

// Duplicate record_ids
const recordIds = records.map(r => r["A"]);
const uniqueIds = new Set(recordIds);
const duplicates = recordIds.length - uniqueIds.size;

// Brand counts
const brandCount = {};
for (const r of records) {
  const b = r["B"];
  if (b) brandCount[b] = (brandCount[b] || 0) + 1;
}

// Model counts
const modelCount = {};
for (const r of records) {
  const m = r["C"];
  if (m) modelCount[m] = (modelCount[m] || 0) + 1;
}

// Country counts
const countryCount = {};
for (const r of records) {
  const c = r["D"];
  if (c) countryCount[c] = (countryCount[c] || 0) + 1;
}

// Year counts
const yearCount = {};
for (const r of records) {
  const y = r["E"];
  if (y) yearCount[y] = (yearCount[y] || 0) + 1;
}

// Country-brand distribution
const countryBrand = {};
for (const r of records) {
  const c = r["D"];
  const b = r["B"];
  if (c && b) {
    if (!countryBrand[c]) countryBrand[c] = new Set();
    countryBrand[c].add(b);
  }
}

// Brand-model combinations
const brandModelCombos = {};
for (const r of records) {
  const b = r["B"];
  const m = r["C"];
  if (b && m) {
    const key = `${b} | ${m}`;
    brandModelCombos[key] = (brandModelCombos[key] || 0) + 1;
  }
}

// Year-brand-model trends
const yearBrand = {};
for (const r of records) {
  const y = r["E"];
  const b = r["B"];
  if (y && b) {
    if (!yearBrand[y]) yearBrand[y] = {};
    yearBrand[y][b] = (yearBrand[y][b] || 0) + 1;
  }
}

// Sentiment distribution
const sentimentCount = {};
for (const r of records) {
  const s = r["M"];
  if (s) sentimentCount[s] = (sentimentCount[s] || 0) + 1;
}

// Platform distribution
const platformCount = {};
for (const r of records) {
  const p = r["G"];
  if (p) platformCount[p] = (platformCount[p] || 0) + 1;
}

// Powertrain distribution
const powertrainCount = {};
for (const r of records) {
  const p = r["K"];
  if (p) powertrainCount[p] = (powertrainCount[p] || 0) + 1;
}

// Sort helpers
const sortDesc = (obj) => Object.entries(obj).sort((a, b) => b[1] - a[1]);
const top10Brands = sortDesc(brandCount).slice(0, 10);
const top10Models = sortDesc(modelCount).slice(0, 10);
const sortedCountries = sortDesc(countryCount);

// --- Output ---
console.log("=".repeat(70));
console.log("APEXLENS GLOBAL SPORTS CAR ANALYTICS — COMPLETE ANALYSIS RESULTS");
console.log("=".repeat(70));

console.log("\n--- DATASET OVERVIEW ---");
console.log(`Total Records: ${totalRecords}`);
console.log(`Total Columns: ${totalCols}`);
console.log(`Total Unique Brands: ${brands.size}`);
console.log(`Total Unique Models: ${models.size}`);
console.log(`Total Unique Countries of Origin: ${countries.size}`);
console.log(`Total Unique Model Years: ${years.size}`);
console.log(`Duplicate Record IDs: ${duplicates}`);
console.log(`Total Missing Values (all columns combined): ${totalMissing}`);

console.log("\n--- MISSING VALUES PER COLUMN ---");
for (const [col, cnt] of Object.entries(missingPerCol)) {
  if (cnt > 0) console.log(`  ${col}: ${cnt} missing`);
}
if (Object.values(missingPerCol).every(v => v === 0)) console.log("  No missing values found.");

console.log("\n--- ALL BRANDS ---");
sortDesc(brandCount).forEach(([b, c]) => console.log(`  ${b}: ${c}`));

console.log("\n--- ALL MODELS ---");
sortDesc(modelCount).forEach(([m, c]) => console.log(`  ${m}: ${c}`));

console.log("\n--- ALL COUNTRIES OF ORIGIN ---");
sortedCountries.forEach(([c, cnt]) => console.log(`  ${c}: ${cnt}`));

console.log("\n--- MODEL YEAR DISTRIBUTION ---");
sortDesc(yearCount).forEach(([y, c]) => console.log(`  ${y}: ${c}`));

console.log("\n--- TOP 10 BRANDS ---");
top10Brands.forEach(([b, c], i) => console.log(`  ${i+1}. ${b}: ${c}`));

console.log("\n--- TOP 10 MODELS ---");
top10Models.forEach(([m, c], i) => console.log(`  ${i+1}. ${m}: ${c}`));

console.log("\n--- COUNTRY WITH HIGHEST MENTIONS ---");
console.log(`  ${sortedCountries[0][0]}: ${sortedCountries[0][1]} records`);

console.log("\n--- COUNTRY-BRAND DISTRIBUTION (unique brands per country) ---");
Object.entries(countryBrand).sort((a,b) => b[1].size - a[1].size).forEach(([c, bSet]) => {
  console.log(`  ${c}: ${bSet.size} unique brands (${[...bSet].join(", ")})`);
});

console.log("\n--- BRAND-MODEL COMBINATIONS ---");
sortDesc(brandModelCombos).forEach(([combo, cnt]) => console.log(`  ${combo}: ${cnt}`));

console.log("\n--- YEAR-BRAND BREAKDOWN ---");
Object.entries(yearBrand).sort((a,b) => parseInt(a[0]) - parseInt(b[0])).forEach(([y, brands]) => {
  const total = Object.values(brands).reduce((s,v)=>s+v,0);
  console.log(`  ${y} (total: ${total}): ${Object.entries(brands).sort((a,b)=>b[1]-a[1]).map(([b,c])=>`${b}:${c}`).join(", ")}`);
});

console.log("\n--- SENTIMENT DISTRIBUTION ---");
sortDesc(sentimentCount).forEach(([s, c]) => console.log(`  ${s}: ${c}`));

console.log("\n--- PLATFORM DISTRIBUTION ---");
sortDesc(platformCount).forEach(([p, c]) => console.log(`  ${p}: ${c}`));

console.log("\n--- POWERTRAIN DISTRIBUTION ---");
sortDesc(powertrainCount).forEach(([p, c]) => console.log(`  ${p}: ${c}`));

console.log("\n--- BRANDS WITH MODEL COVERAGE ---");
const brandModels = {};
for (const r of records) {
  const b = r["B"]; const m = r["C"];
  if (b && m) {
    if (!brandModels[b]) brandModels[b] = new Set();
    brandModels[b].add(m);
  }
}
Object.entries(brandModels).sort((a,b) => b[1].size - a[1].size).forEach(([b, ms]) => {
  console.log(`  ${b}: ${ms.size} unique models (${[...ms].join(", ")})`);
});
