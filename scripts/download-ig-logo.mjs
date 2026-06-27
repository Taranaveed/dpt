import fs from "fs";

const h = fs.readFileSync("public/branding/ig-page.html", "utf8");
const m = h.match(/property="og:image" content="([^"]+)"/);
const url = m?.[1]?.replace(/&amp;/g, "&");
if (!url) {
  console.error("No og:image found");
  process.exit(1);
}

const res = await fetch(url, {
  headers: { "User-Agent": "Mozilla/5.0", Referer: "https://www.instagram.com/" },
});
const buf = Buffer.from(await res.arrayBuffer());
fs.writeFileSync("public/branding/yrp-logo.jpg", buf);
console.log("Saved", buf.length, "bytes");
