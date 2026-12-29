import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("manifest and app icons work from a project subdirectory", () => {
  const manifest = JSON.parse(readFileSync("public/manifest.webmanifest","utf8"));
  const base = new URL("https://example.org/blockhouse/manifest.webmanifest");
  for (const key of ["start_url","scope","id"])
    assert.equal(new URL(manifest[key],base).pathname,"/blockhouse/");
  assert.equal(manifest.display,"standalone");
  for (const icon of manifest.icons) {
    const png=readFileSync("public/"+icon.src);
    assert.equal(icon.sizes,png.readUInt32BE(16)+"x"+png.readUInt32BE(20));
  }
});

test("install uses a browser offer once, falls back to help and hides in standalone", async () => {
  const win = globalThis.window = new EventTarget();
  win.matchMedia = () => ({matches:false});
  const {installOptions} = await import("./src/install.js");
  let calls = 0, help = "";
  const offer = new Event("beforeinstallprompt",{cancelable:true});
  offer.prompt = async () => {calls++;};
  offer.userChoice = Promise.resolve({outcome:"accepted"});
  win.dispatchEvent(offer);
  const menu = () => installOptions(html => {help=html;},()=>{},()=>{});
  assert.ok(offer.defaultPrevented);
  await menu()[0][1]();
  await menu()[0][1]();
  assert.equal(calls,1);
  assert.match(help,/Add to Home Screen/);
  win.matchMedia = () => ({matches:true});
  assert.equal(menu().length,0);
  delete globalThis.window;
});
