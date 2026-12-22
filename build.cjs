const fs = require("node:fs"),
  { execFileSync } = require("node:child_process");
const { pinyin } = require("pinyin-pro"),
  simplify = require("opencc-js").Converter({ from: "tw", to: "cn" });
fs.mkdirSync("raw", { recursive: true });
function read(file, path) {
  const dest = "raw/" + file;
  if (!fs.existsSync(dest))
    execFileSync(process.platform === "win32" ? "curl.exe" : "curl", [
      "-fLsS",
      "--retry",
      "3",
      "https://raw.githubusercontent.com/" + encodeURI(path),
      "-o",
      dest,
    ]);
  return JSON.parse(fs.readFileSync(dest));
}
const poetry = (file) =>
  read(
    "cp-" + file.split("/").pop(),
    "chinese-poetry/chinese-poetry/b8594f81a89752241442f2ce267d6f66f96704ee/" + file,
  );
const rows = [],
  seen = new Set();
function add(type, line, source = "", excerpt = line, end = line.length) {
  if (
    !/^[\u3400-\u9fff]{2,16}$/.test(
      type === "成语" ? line.replace(/[，、]/g, "") : line,
    ) ||
    seen.has(type + line)
  )
    return;
  const sound = pinyin(line, { type: "array", toneSandhi: false }).at(-1);
  if (!/^[a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+$/.test(sound)) return;
  rows.push([type, line, source, sound, excerpt, end]);
  seen.add(type + line);
}
function poem(type, p) {
  const title = p.chapter || p.rhythmic || p.title;
  if (!p.author || !title) return;
  const source = simplify(p.author + "《" + title.trim() + "》");
  excerpts(
    type,
    source,
    p.paragraphs.map((line) =>
      simplify(line).replace(/[（(][^）)]*[）)]/g, ""),
    ),
  );
}
function excerpts(type, source, paragraphs) {
  // Keep couplets together. Attach isolated short clauses to their nearest neighbour within the same work.
  const chunks = [];
  for (const paragraph of paragraphs) {
    const parts =
      paragraph
        .replace(/\s/g, "")
        .match(/[^，。？！；、：,.!?;]+[，。？！；、：,.!?;]*/g) || [];
    while (parts.length) {
      let size = parts.length <= 3 ? parts.length : 2;
      if (
        parts.length > 4 &&
        !/[。！？]$/.test(parts[1]) &&
        /[。！？]$/.test(parts[2])
      )
        size = 3;
      chunks.push(parts.splice(0, size));
    }
  }
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    let parts = chunk;
    if (chunk.length === 1) {
      if (chunks[i + 1]?.length === 1) parts = [...chunk, ...chunks[++i]];
      else if (i > 0) parts = [...chunks[i - 1].slice(-2), ...chunk];
      else if (chunks[i + 1]) parts = [...chunk, ...chunks[i + 1].slice(0, 2)];
    }
    const excerpt = parts.join("");
    let offset = 0;
    for (const part of parts) {
      const line = part.replace(/[，。？！；、：,.!?;]+$/, "");
      if (chunk.length > 1 || parts.length === 2 || chunk.includes(part))
        add(type, line, source, excerpt, offset + line.length);
      offset += part.length;
    }
  }
}
for (const group of poetry("蒙学/tangshisanbaishou.json").content)
  for (const p of group.content) poem("唐诗", p);
for (const p of poetry("宋词/宋词三百首.json")) poem("宋词", p);
for (const n of [31, 32, 33, 44, 45, 46])
  for (const p of poetry("全唐诗/poet.song." + n + "000.json"))
    if (["蘇軾", "王安石"].includes(p.author)) poem("宋诗", p);
for (const item of read(
  "xinhua-idiom.json",
  "QianyangPeng/chinese-rhyme-finder/78d2f2fddb4a1a2876717a282363983d8bff67ff/static/data/xinhua-idiom.json",
).phrases)
  add("成语", item.text);
for (const [type, source, lines] of [
  [
    "唐诗",
    "杜牧《山行》",
    "远上寒山石径斜，白云生处有人家，停车坐爱枫林晚，霜叶红于二月花",
  ],
  [
    "唐诗",
    "孟郊《登科后》",
    "昔日龌龊不足夸，今朝放荡思无涯，春风得意马蹄疾，一日看尽长安花",
  ],
  [
    "唐诗",
    "李白《望庐山瀑布》",
    "日照香炉生紫烟，遥看瀑布挂前川，飞流直下三千尺，疑是银河落九天",
  ],
  [
    "唐诗",
    "杜甫《春夜喜雨》",
    "好雨知时节，当春乃发生，随风潜入夜，润物细无声，野径云俱黑，江船火独明，晓看红湿处，花重锦官城",
  ],
  [
    "宋词",
    "苏轼《浣溪沙》",
    "簌簌衣巾落枣花，村南村北响缫车，牛衣古柳卖黄瓜，酒困路长惟欲睡，日高人渴漫思茶，敲门试问野人家",
  ],
  [
    "宋词",
    "苏轼《定风波》",
    "莫听穿林打叶声，何妨吟啸且徐行，竹杖芒鞋轻胜马，谁怕，一蓑烟雨任平生",
  ],
  [
    "宋诗",
    "陆游《游山西村》",
    "莫笑农家腊酒浑，丰年留客足鸡豚，山重水复疑无路，柳暗花明又一村，箫鼓追随春社近，衣冠简朴古风存，从今若许闲乘月，拄杖无时夜叩门",
  ],
  [
    "宋诗",
    "杨万里《晓出净慈寺送林子方》",
    "毕竟西湖六月中，风光不与四时同，接天莲叶无穷碧，映日荷花别样红",
  ],
  [
    "宋诗",
    "朱熹《春日》",
    "胜日寻芳泗水滨，无边光景一时新，等闲识得东风面，万紫千红总是春",
  ],
]) {
  const parts = lines.split("，"),
    paragraphs = [];
  while (parts.length) {
    const piece = parts.splice(0, type === "宋词" ? 3 : 2);
    paragraphs.push(piece.join("，") + "。");
  }
  excerpts(type, source, paragraphs);
}
const favorites =
  "腹有诗书气自华 霜叶红于二月花 簌簌衣巾落枣花 锦上添花 朴实无华 烟笼寒水月笼沙 日高人渴漫思茶 海角天涯 低头思故乡 轻舟已过万重山 润物细无声 一蓑烟雨任平生 映日荷花别样红 万紫千红 一往无前 举头望明月 柳暗花明又一村 明月几时有 一日看尽长安花".split(
    " ",
  );
function rank([type, line]) {
  let i = favorites.indexOf(line);
  return i < 0 ? 100 : i;
}
rows.sort((a, b) => rank(a) - rank(b));
console.log(
  rows.slice(0, 5),
  Object.fromEntries(
    ["唐诗", "宋诗", "宋词", "成语"].map((t) => [
      t,
      rows.filter((r) => r[0] === t).length,
    ]),
  ),
);
fs.writeFileSync("corpus.js", "const corpus=" + JSON.stringify(rows));
fs.copyFileSync("node_modules/pinyin-pro/dist/index.js", "pinyin.js");
