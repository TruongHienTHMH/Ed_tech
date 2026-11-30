/* eslint-disable @typescript-eslint/no-require-imports */
/** Kiểm thử cách tính khối giá combo */
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "..", "lib", "pricing", "combo-pricing.ts"), "utf8");
const moduleExports = {};
new Function(
  "exports",
  ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
)(moduleExports);
const { buildComboPricing } = moduleExports;

const courses = [
  { id: "sql", slug: "sql", tuitionVnd: 2990000 },
  { id: "thinking", slug: "thinking", tuitionVnd: 3790000 },
];
const combo = {
  packageType: "combo",
  isActive: true,
  salePrice: 5690000,
  sortOrder: 1,
  includedCourseIds: ["sql", "thinking"],
};

const result = buildComboPricing([combo], courses);
assert.strictEqual(result.originalPrice, 6780000);
assert.strictEqual(result.savingsAmount, 1090000);
assert.strictEqual(result.savingsPercent, 16);

// Thiếu dữ liệu thì ẩn khối, không dùng số tự đặt
assert.strictEqual(buildComboPricing([], courses), null);
assert.strictEqual(buildComboPricing([{ ...combo, salePrice: 0 }], courses), null);
assert.strictEqual(buildComboPricing([{ ...combo, isActive: false }], courses), null);
assert.strictEqual(buildComboPricing([{ ...combo, packageType: "single" }], courses), null);
assert.strictEqual(buildComboPricing([{ ...combo, includedCourseIds: [] }], courses), null);
assert.strictEqual(buildComboPricing([combo], courses.slice(0, 1)), null);

// Giá combo không rẻ hơn thì không báo tiết kiệm âm
assert.strictEqual(buildComboPricing([{ ...combo, salePrice: 7000000 }], courses).savingsAmount, 0);

console.log("🎉 KIỂM THỬ GIÁ COMBO: PASS");
