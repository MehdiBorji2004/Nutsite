import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import path from "node:path";
import Module from "node:module";
import ts from "typescript";

function loadTypeScript(relativePath) {
  const filename = path.resolve(relativePath);
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const loadedModule = new Module(filename);
  loadedModule.filename = filename;
  loadedModule.paths = Module._nodeModulePaths(path.dirname(filename));
  loadedModule._compile(output, filename);
  return loadedModule.exports;
}

const { normalizeSearch, matchesSearch } = loadTypeScript(
  "src/utils/search.ts",
);
const { normalizeInstagramUrl } = loadTypeScript("src/utils/urls.ts");
const { isAdminData } = loadTypeScript("src/utils/storage.ts");
const { readImageDimensions } = loadTypeScript("src/utils/image.ts");
const { seed } = loadTypeScript("src/data/seed.ts");

test("Persian and Arabic text normalization handles digits and letter variants", () => {
  assert.equal(normalizeSearch("  كيان ۱۲۳ ي "), "کیان 123 ی");
});

test("search matches normalized Persian content", () => {
  assert.equal(matchesSearch(["پسته اكْبَری"], "اکبری"), true);
  assert.equal(matchesSearch(["بادام درختی"], "گردو"), false);
});

test("Instagram URL accepts only HTTPS Instagram addresses", () => {
  assert.equal(
    normalizeInstagramUrl("instagram.com/example"),
    "https://instagram.com/example",
  );
  assert.equal(
    normalizeInstagramUrl("https://www.instagram.com/example/"),
    "https://www.instagram.com/example/",
  );
  assert.equal(normalizeInstagramUrl("http://instagram.com/example"), null);
  assert.equal(
    normalizeInstagramUrl("https://instagram.com.evil.example/example"),
    null,
  );
  assert.equal(normalizeInstagramUrl("javascript:alert(1)"), null);
});

test("seed data matches the runtime storage contract", () => {
  assert.equal(isAdminData(seed), true);
});

test("storage contract rejects unsafe image schemes and malformed records", () => {
  const corrupted = structuredClone(seed);
  corrupted.products[0].image = "javascript:alert(1)";
  assert.equal(isAdminData(corrupted), false);

  const malformed = structuredClone(seed);
  malformed.categories[0].active = "yes";
  assert.equal(isAdminData(malformed), false);
});

test("PNG dimension parser reads dimensions from the header before image decoding", () => {
  const header = new Uint8Array(24);
  header.set([137, 80, 78, 71, 13, 10, 26, 10], 0);
  const view = new DataView(header.buffer);
  view.setUint32(16, 1920);
  view.setUint32(20, 1080);
  assert.deepEqual(readImageDimensions(header, "image/png"), {
    width: 1920,
    height: 1080,
  });
});

test("JPEG dimension parser reads a Start Of Frame segment", () => {
  const header = new Uint8Array([
    0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x04, 0x38, 0x07, 0x80, 0x03,
    0x01, 0x11, 0x00, 0x02, 0x11, 0x00, 0x03, 0x11, 0x00,
  ]);
  assert.deepEqual(readImageDimensions(header, "image/jpeg"), {
    width: 1920,
    height: 1080,
  });
});

test("WebP extended header dimensions are decoded correctly", () => {
  const header = new Uint8Array(30);
  header.set([82, 73, 70, 70], 0);
  header.set([87, 69, 66, 80], 8);
  header.set([86, 80, 56, 88], 12);
  header[24] = 0x7f;
  header[25] = 0x07;
  header[26] = 0;
  header[27] = 0x37;
  header[28] = 0x04;
  header[29] = 0;
  assert.deepEqual(readImageDimensions(header, "image/webp"), {
    width: 1920,
    height: 1080,
  });
});
