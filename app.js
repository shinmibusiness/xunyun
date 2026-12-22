const $ = (s) => document.querySelector(s),
  box = $("#word"),
  tone = $("#tone"),
  nav = $("nav"),
  list = $("#list");
const groups = [
  "麻 a ia ua",
  "波 o e uo",
  "皆 ie üe",
  "开 ai uai",
  "微 ei ui",
  "豪 ao iao",
  "尤 ou iu",
  "寒 an ian uan üan",
  "文 en in un ün",
  "唐 ang iang uang",
  "庚 eng ing ong iong",
  "齐 i ü",
  "支 -i er",
  "姑 u",
];
function rhyme(sound) {
  let s = sound
    .normalize("NFD")
    .replace(/[\u0300\u0301\u0304\u030c]/g, "")
    .normalize("NFC");
  if (/^(zh?|ch?|sh?|r)i$/.test(s)) s = "-i";
  else
    s = s
      .replace(/^yu/, "ü")
      .replace(/^([jqx])u/, "ü")
      .replace(/^y(in|ing|i)$/, "$1")
      .replace(/^you$/, "iu")
      .replace(/^y/, "i")
      .replace(/^wei$/, "ui")
      .replace(/^wen$/, "un")
      .replace(/^weng$/, "eng")
      .replace(/^wu$/, "u")
      .replace(/^w/, "u")
      .replace(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])/, "");
  return groups.find((g) => g.split(" ").slice(1).includes(s));
}
const pitch = (p) =>
  ["āēīōūǖ", "áéíóúǘ", "ǎěǐǒǔǚ", "àèìòùǜ"].findIndex((set) =>
    [...p].some((x) => set.includes(x)),
  );
const index = new Map();
for (const row of corpus) {
  const g = rhyme(row[3]);
  if (!index.has(g)) index.set(g, []);
  index.get(g).push(row);
}
let tab = "诗词",
  key,
  pronunciations,
  sound;
function button(parent, title, action, selected = false) {
  const btn = document.createElement("button");
  btn.textContent = title;
  btn.onclick = action;
  if (selected) btn.className = "active";
  parent.append(btn);
  return btn;
}
function render() {
  const group = sound && rhyme(sound);
  nav.replaceChildren();
  list.replaceChildren();
  $("#sounds").replaceChildren();
  $("#glyph").textContent = group ? key : "？";
  tone.disabled = !group;
  if (!group) {
    $("#info").textContent = /^\p{Script=Han}$/u.test(key)
      ? "暂未找到读音，请换一个字"
      : "请输入一个汉字";
    return;
  }
  const [name, ...finals] = group.split(" ");
  $("#info").innerHTML =
    "<b>" +
    sound +
    "　·　" +
    name +
    "韵</b><small>普通话宽韵　" +
    finals.join("、") +
    "</small>";
  if (pronunciations.length > 1)
    for (const p of pronunciations)
      button(
        $("#sounds"),
        p,
        () => {
          sound = p;
          render();
        },
        p === sound,
      );
  const seen = new Set();
  const rows = index
    .get(group)
    .filter((r) => !tone.checked || pitch(r[3]) === pitch(sound))
    .filter(([type, , , , excerpt]) => {
      const id = type + excerpt;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  const matches = (t, r) => (t === "诗词" ? r[0] !== "成语" : r[0] === t);
  for (const t of ["诗词", "唐诗", "宋诗", "宋词", "成语"]) {
    const btn = button(
      nav,
      t,
      () => {
        tab = t;
        render();
      },
      tab === t,
    );
    const count = document.createElement("small");
    count.textContent = rows.filter((r) => matches(t, r)).length;
    btn.append(count);
  }
  const results = rows.filter((r) => matches(tab, r));
  let offset = 0;
  function next() {
    $("#more")?.remove();
    for (const [type, , source, p, s, end] of results.slice(
      offset,
      offset + 30,
    )) {
      const row = document.createElement("article");
      row.innerHTML =
        "<span>" +
        type +
        '</span><div><div class="line">' +
        '</div><small></small></div><button title="复制"><svg width="20" height="21" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="6" y="6" width="12" height="13" rx="2"/><path d="M3 14H2V2H13V4"/></svg></button>';
      const mark = document.createElement("em");
      mark.textContent = s[end - 1];
      const line = row.querySelector(".line");
      let start = 0;
      for (const part of s.match(
        /[^，。？！；、：,.!?;]+[，。？！；、：,.!?;]*/g,
      ) || [s]) {
        const clause = document.createElement("span");
        const pos = end - start - 1;
        if (pos >= 0 && pos < part.length)
          clause.append(part.slice(0, pos), mark, part.slice(pos + 1));
        else clause.textContent = part;
        line.append(clause);
        start += part.length;
      }
      row.querySelector("button").setAttribute("aria-label", "复制" + s);
      row.querySelector("small").textContent =
        p + (source ? "　·　" + source : "");
      const copy = row.querySelector("button");
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(s);
          const icon = copy.innerHTML;
          copy.disabled = true;
          copy.textContent = "已复制";
          setTimeout(() => {
            copy.innerHTML = icon;
            copy.disabled = false;
          }, 1100);
        } catch {
          prompt("请手动复制", s);
        }
      };
      list.append(row);
    }
    offset += 30;
    if (offset < results.length) button(list, "加载更多", next).id = "more";
  }
  next();
  if (!results.length)
    list.textContent = "没有匹配项，请换一个读音或调整筛选条件。";
}
function search() {
  key = box.value.trim();
  $("main").hidden = !key;
  tab = "诗词";
  pronunciations = /^\p{Script=Han}$/u.test(key)
    ? pinyinPro.polyphonic(key)[0].split(" ").filter(rhyme)
    : [];
  if (pronunciations.some((p) => pitch(p) >= 0))
    pronunciations = pronunciations.filter((p) => pitch(p) >= 0);
  sound = pronunciations[0];
  render();
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  search();
};
box.onfocus = () => box.select();
tone.onchange = render;
for (const k of "家花风山江")
  button($("aside"), k, () => {
    box.value = k;
    search();
  });
box.oninput = () => {
  if (!box.value.trim()) search();
};
