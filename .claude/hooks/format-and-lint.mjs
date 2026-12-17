#!/usr/bin/env node
// PostToolUse: 편집된 파일에 Prettier → ESLint --fix 적용.
// 남은 ESLint 오류는 exit 2로 Claude에게 되돌려 바로 고치게 한다.
// node_modules가 아직 없으면(스캐폴딩 전) 조용히 통과한다.
import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

const input = JSON.parse(readFileSync(0, "utf8") || "{}");
const filePath = input?.tool_input?.file_path;
const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
if (!filePath || !existsSync(filePath)) process.exit(0);

const rel = path.relative(root, filePath);
if (rel.startsWith("..") || rel.includes("node_modules") || rel.startsWith(".next")) process.exit(0);

const bin = (name) => path.join(root, "node_modules", ".bin", name);
const ext = path.extname(filePath);

const PRETTIER_EXT = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".json", ".md", ".mdx"];
const ESLINT_EXT = [".ts", ".tsx", ".js", ".jsx", ".mjs"];

if (PRETTIER_EXT.includes(ext) && existsSync(bin("prettier"))) {
  spawnSync(bin("prettier"), ["--write", "--log-level", "warn", filePath], { cwd: root, stdio: "ignore" });
}

if (ESLINT_EXT.includes(ext) && existsSync(bin("eslint")) && !rel.startsWith(".claude")) {
  const r = spawnSync(bin("eslint"), ["--fix", "--no-warn-ignored", filePath], { cwd: root, encoding: "utf8" });
  if (r.status === 1) {
    process.stderr.write(`ESLint 오류가 남아 있습니다 (${rel}):\n${r.stdout}${r.stderr}`);
    process.exit(2);
  }
}
process.exit(0);
