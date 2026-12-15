import { expect } from "@playwright/test";

const button=(page,name)=>page.getByRole("button",{name,exact:true});
const click=(page,name)=>button(page,name).click();

async function layout(page) {
  const failures=await page.evaluate(()=>{
    const problems=[];
    const visible=document.querySelector("dialog[open]") || document.querySelector("[data-startup-surface]");
    if (document.documentElement.scrollWidth>window.innerWidth || visible.scrollWidth>visible.clientWidth+1) problems.push("horizontal scroll");
    for (const el of visible.querySelectorAll("button,a,input,textarea,summary")) {
      const {width,height}=el.getBoundingClientRect();
      if (!width || !height) continue;
      if (width<44 || height<44 || parseFloat(getComputedStyle(el).fontSize)<14)
        problems.push([el.textContent || el.name,width,height,getComputedStyle(el).fontSize]);
    }
    return problems;
  });
  expect(failures).toEqual([]);
}

async function checkHome(page) {
  await expect(button(page,"Run discovery")).toBeEnabled();
  await expect(page.locator("[data-worker]")).toHaveCount(4);
  await expect(page.locator(".so-path button")).toHaveCount(3);
  await expect(page.locator(".so-path [aria-current]")).toContainText("Discover");
  await expect(page.locator("main")).not.toContainText(/Grok|Gemini|Bidu|Claude|Codex|SIM-/);
  await layout(page);
  const bounds=await button(page,"Run discovery").boundingBox();
  expect(bounds.y+bounds.height).toBeLessThan(640);
  await click(page,"Team");
  await expect(page.locator("[data-worker]")).toHaveCount(11);
  await layout(page);
  await click(page,"Build");
  await expect(page.locator("[data-worker]")).toHaveCount(3);
  const builder=page.locator('[data-worker="builder"]');
  await builder.click();
  const dialog=page.getByRole("dialog");
  await expect(dialog).toHaveAttribute("aria-modal","true");
  await expect(page.locator("[data-startup-surface]")).toHaveAttribute("inert","");
  await expect(dialog).toContainText("private prototype");
  await expect(button(dialog,"Run this task")).toHaveCount(0);
  await page.keyboard.press("Shift+Tab");
  await expect(button(dialog,"Back")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(builder).toBeFocused();
  await click(page,"Today");
}

export async function checkPractice(page) {
  await checkHome(page);
  await click(page,"Run discovery");
  await click(page,"Review test plan");
  const dialog=page.getByRole("dialog");
  await expect(dialog).toContainText("What earns a build?");
  await layout(page);
  await click(dialog,"Approve test plan");
  await click(page,"Record results");
  await layout(page);
  await click(dialog,"Use example numbers");
  await click(dialog,"Evaluate results");
  await click(page,"Review build decision");
  await expect(dialog).toContainText("86.7%");
  await expect(dialog).toContainText("Practice figures");
  await click(dialog,"Approve build");
  await click(page,"Review prototype");
  await expect(dialog).toContainText("Tester");
  await expect(dialog.locator("dd")).toHaveText(Array(5).fill("Passed"));
  await layout(page);
  const download=page.waitForEvent("download");
  await click(dialog,"Download prototype");
  expect((await download).suggestedFilename()).toBe("Private-prototype.html");
  await click(dialog,"Approve practice launch");
  await expect(button(page,"Start next cycle")).toBeEnabled();
  await expect(page.locator(".so-path [aria-current]")).toContainText("Run & grow");
  await click(page,"Plan");
  await layout(page);
  await expect(page.locator(".so-activity li")).toHaveCount(17);
  await expect(page.locator("main")).toContainText("6 payments from 600 visits");
  await page.locator(".so-activity li").first().getByRole("button").click();
  await expect(dialog).toContainText("Inputs");
  await expect(dialog.locator(".so-activity li")).toHaveCount(3);
  await click(dialog,"Back");
  await click(page,"Decisions");
  await layout(page);
  await click(page,"Start next cycle");
  await dialog.locator("textarea").first().fill("People need a simpler follow-up.");
  await dialog.locator("summary").click();
  await dialog.locator('input[name="served"]').fill("4");
  await dialog.locator('input[name="returned"]').fill("1");
  await click(dialog,"Start the next discovery");
  await expect(button(page,"Review test plan")).toBeEnabled();
  await click(page,"Plan");
  await expect(page.locator("main")).toContainText("People need a simpler follow-up.");
  await expect(page.locator("main")).toContainText("No results recorded");
  await expect(page.locator("main")).toContainText("25% · 1 of 4 served");
  await click(page,"Settings");
  await click(dialog,"Reset to the example");
  await click(dialog,"Clear and restart");
  await expect(button(page,"Run discovery")).toBeEnabled();
}

export async function checkStartupServed(browser, url) {
  for (const width of [1280,390,320]) {
    const page=await browser.newPage({viewport:{width,height:800}});
    const errors=[];
    page.setDefaultTimeout(6000);
    page.on("pageerror",e=>{errors.push(e.message); console.error("Browser error",e.message);});
    page.on("request",r=>{
      if (r.method()!=="GET" || new URL(r.url()).origin!==new URL(url).origin) errors.push("Unexpected external or write request");
    });
    try {
      await page.goto(url);
      await page.getByRole("link",{name:"Startup OS",exact:true}).click();
      await checkHome(page);
      await click(page,"Use my idea");
      const dialog=page.getByRole("dialog");
      await layout(page);
      for (const [name,value] of Object.entries({
        business:"Sample project",goal:"Help shops order the right amount",audience:"local retailers",
        problem:"Seasonal orders are hard to plan",offer:"Order planning review",
      })) await dialog.locator("input[name="+name+"]").fill(value);
      await dialog.locator("summary").click();
      await dialog.locator("textarea").fill("Seasonal orders come late\nSeasonal orders take weeks");
      await click(dialog,"Save brief");
      await expect(page.getByText("Private draft",{exact:true})).toBeVisible();
      await page.locator('[data-worker="chief"]').click();
      await click(dialog,"Run this task");
      await expect(button(page,"Continue work")).toBeEnabled();
      await click(page,"Pause team");
      await page.reload();
      await expect(page.locator("h1")).toContainText("Your team is paused");
      await expect(page.locator("main")).toContainText("Sample project");
      await click(page.locator("header"),"Resume team");
      await click(page,"Continue work");
      await click(page,"Review test plan");
      await expect(dialog).toContainText("Order planning review");
      await expect(dialog).toContainText("seasonal orders");
      await click(dialog,"Approve test plan");
      await click(page,"Record results");
      await expect(button(dialog,"Use example numbers")).toHaveCount(0);
      for (const [name,n] of Object.entries({visits:600,payments:1,spent:0,refunds:0}))
        await dialog.locator("input[name="+name+"]").fill(String(n));
      await click(dialog,"Evaluate results");
      await click(page,"Review the result");
      await expect(dialog).toContainText("Unverified");
      await expect(button(dialog,"Approve build")).toHaveCount(0);
      await click(dialog,"Stop this idea");
      await expect(button(page,"Try a new idea")).toBeVisible();
      expect(errors).toEqual([]);
      console.log("PASS founder brief, roles, persistence, gates and mobile layout at",width);
    } finally { await page.close(); }
  }
}
