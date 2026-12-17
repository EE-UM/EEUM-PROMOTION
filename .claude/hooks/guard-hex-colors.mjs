#!/usr/bin/env node
// PreToolUse: 컴포넌트(src/components, src/app/*.tsx)에 브랜드 토큰이 아닌 hex 색을
// 하드코딩하려 하면 막는다. 토큰 정의 파일(globals.css, tailwind 설정)은 예외.
import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync(0, "utf8") || "{}");
const ti = input?.tool_input ?? {};
const filePath = ti.file_path ?? "";

if (!/\/src\/.*\.(tsx|jsx)$/.test(filePath)) process.exit(0);
if (/opengraph-image|twitter-image|icon\.tsx$/.test(filePath)) process.exit(0); // ImageResponse는 inline 색 필요

const text = [ti.content, ti.new_string, ...(ti.edits ?? []).map((e) => e.new_string)]
  .filter(Boolean)
  .join("\n");

const hexes = [...new Set(text.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) ?? [])];
if (hexes.length === 0) process.exit(0);

process.stderr.write(
  `컴포넌트에 hex 색(${hexes.join(", ")})을 직접 쓰지 마세요. ` +
    `Tailwind 브랜드 토큰(bg-main, bg-content, text-accent, text-text, text-footnote, text-gray 등)을 사용하고, ` +
    `새 색이 필요하면 globals.css의 토큰에 먼저 추가하세요. (CLAUDE.md "브랜드 / 디자인")`,
);
process.exit(2);
