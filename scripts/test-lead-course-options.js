/* eslint-disable @typescript-eslint/no-require-imports */
/** Kiểm thử cách chọn khoá học trong form đăng ký */
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const ts = require("typescript");

function load(relativePath) {
  const source = fs.readFileSync(path.join(__dirname, "..", relativePath), "utf8");
  const moduleExports = {};
  new Function(
    "exports",
    "require",
    ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
  )(moduleExports, (request) => load(`${request.replace("@/", "")}.ts`));
  return moduleExports;
}

const { resolveCourseId, summarizeCourseSelection } = load("lib/modules/leads/course-options.ts");

const courses = [
  { id: "end-to-end-analytics", slug: "end-to-end-analytics", title: "Combo" },
  { id: "sql-for-data-analytics", slug: "sql-for-data-analytics", title: "SQL" },
  { id: "data-analytical-thinking", slug: "data-analytical-thinking", title: "Thinking" },
];

assert.strictEqual(resolveCourseId(courses, "sql-for-data-analytics"), "sql-for-data-analytics");
assert.strictEqual(resolveCourseId(courses, "analytics-thinking"), "data-analytical-thinking");
assert.strictEqual(resolveCourseId(courses, undefined), undefined);
assert.strictEqual(resolveCourseId(courses, "khong-ton-tai"), undefined);

assert.deepStrictEqual(
  summarizeCourseSelection(courses, ["data-analytical-thinking", "sql-for-data-analytics"]),
  { courseId: "sql-for-data-analytics", courseNames: "SQL, Thinking" }
);

// CMS rỗng: lead vẫn gửi được
assert.deepStrictEqual(summarizeCourseSelection([], ["cu"]), {
  courseId: "general",
  courseNames: "Tư vấn chung",
});

console.log("🎉 KIỂM THỬ CHỌN KHOÁ TRONG FORM: PASS");
