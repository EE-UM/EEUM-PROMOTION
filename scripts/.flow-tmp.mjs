import { chromium } from "playwright";
const [OUT, id] = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chrome" });
const errs = [];
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
page.on("pageerror", (e) => errs.push(String(e)));
const hide = () => page.addStyleTag({ content: "nextjs-portal{display:none}" });
// 2-2
await page.goto("http://localhost:3000/make", { waitUntil: "networkidle" });
await page.waitForTimeout(1500); await hide();
await page.getByRole("button", { name: /첫 눈/ }).first().click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${OUT}/s1.png` });
// 2-3
await page.getByRole("button", { name: "다음" }).click();
await page.waitForTimeout(300);
await page.locator("textarea").fill("처음 혼자 이사 온 날, 창밖에 첫눈이 내렸어요. 그날부터 올해는 이 노래였어요.");
await page.screenshot({ path: `${OUT}/s2.png` });
// 2-4
await page.goto(`http://localhost:3000/c/${id}/done`, { waitUntil: "networkidle" });
await page.waitForTimeout(1800); await hide();
await page.screenshot({ path: `${OUT}/s3.png` });
await page.getByRole("button", { name: "친구에게 공유하기" }).click();
await page.waitForTimeout(800);
await page.screenshot({ path: `${OUT}/s4.png` });
// 3-4
await page.goto(`http://localhost:3000/c/${id}`, { waitUntil: "networkidle" });
await page.waitForTimeout(1200); await hide();
await page.screenshot({ path: `${OUT}/s6.png` });
await page.getByRole("button", { name: /바늘을 LP 위에 올려보세요/ }).click();
await page.waitForTimeout(2500);
await page.screenshot({ path: `${OUT}/s6play.png` });
// home playing
await page.goto(`http://localhost:3000/`, { waitUntil: "networkidle" });
await page.waitForTimeout(1200); await hide();
await page.getByRole("button", { name: /바늘을 LP 위에 올려보세요/ }).click();
await page.waitForTimeout(2500);
await page.screenshot({ path: `${OUT}/s0play.png` });
console.log(errs.length ? errs.join("\n") : "no errors");
await browser.close();
