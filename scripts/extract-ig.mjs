import fs from "fs";

const h = fs.readFileSync("public/branding/ig-page.html", "utf8");

const ogImage = h.match(/property="og:image" content="([^"]+)"/);
const ogTitle = h.match(/property="og:title" content="([^"]+)"/);
const ogDesc = h.match(/property="og:description" content="([^"]+)"/);

function decodeHtml(s) {
  return s
    ?.replace(/&amp;/g, "&")
    .replace(/&#x([0-9A-Fa-f]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(parseInt(num, 10)));
}

const names = [...h.matchAll(/"full_name":"([^"]*)"/g)].map((m) => m[1]).filter(Boolean);
const bios = [...h.matchAll(/"biography":"([^"]*)"/g)].map((m) => m[1]).filter(Boolean);
const picsHd = [...h.matchAll(/"profile_pic_url_hd":"([^"]*)"/g)].map((m) => decodeHtml(m[1].replace(/\\u0026/g, "&")));
const pics = [...h.matchAll(/"profile_pic_url":"([^"]*)"/g)].map((m) => decodeHtml(m[1].replace(/\\u0026/g, "&")));

console.log(JSON.stringify({
  ogImage: decodeHtml(ogImage?.[1]),
  ogTitle: decodeHtml(ogTitle?.[1]),
  ogDesc: decodeHtml(ogDesc?.[1]),
  fullNames: [...new Set(names)],
  biographies: [...new Set(bios)],
  profilePicHd: picsHd.at(-1) ?? picsHd[0],
  profilePic: pics.at(-1) ?? pics[0],
}, null, 2));
