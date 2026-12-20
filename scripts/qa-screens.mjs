// 랜딩 QA 스크린샷: 홈(대기) → 바늘 드래그(재생) → 카드 페이지 → 만들기. 시스템 Chrome 사용.
// 사용: node scripts/qa-screens.mjs <outDir> [baseUrl] [cardId]
import { chromium } from "playwright";

const [outDir = ".", base = "http://localhost:3000", cardId] = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chrome" });
const widths = [
  { name: "390", viewport: { width: 390, height: 844 } },
  { name: "360", viewport: { width: 360, height: 640 } },
  { name: "390s", viewport: { width: 390, height: 664 } }, // iPhone Safari 툴바 포함 실제 높이
  { name: "390m", viewport: { width: 390, height: 738 } },
];

for (const { name, viewport } of widths) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, hasTouch: false });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  await page.goto(base, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${outDir}/home-idle-${name}.png` });

  // 톤암에 포커스 후 Enter = 바늘 올리기 (키보드 접근성 경로)
  await page.getByRole("button", { name: /랜덤 사연 듣기/ }).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${outDir}/home-playing-${name}.png` });
  const audio = await page.evaluate(() => {
    const a = document.querySelector("audio");
    return a ? { paused: a.paused, time: a.currentTime.toFixed(1), src: a.src.slice(0, 40) } : null;
  });
  console.log(name, "audio", JSON.stringify(audio));

  if (cardId) {
    await page.goto(`${base}/c/${cardId}`, { waitUntil: "networkidle" });
    await page.screenshot({ path: `${outDir}/card-${name}.png` });
  }
  await page.goto(`${base}/make`, { waitUntil: "networkidle" });
  await page.getByRole("searchbox").fill("Last Christmas");
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${outDir}/make-${name}.png` });

  console.log(name, errors.length ? `errors: ${errors.join(" | ")}` : "no console errors");
  await ctx.close();
}
await browser.close();
