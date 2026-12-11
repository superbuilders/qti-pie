var __defProp = Object.defineProperty;
var __returnValue = (v) => v;
function __exportSetter(name, newValue) {
  this[name] = __returnValue.bind(null, newValue);
}
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
      configurable: true,
      set: __exportSetter.bind(all, name)
    });
};

// ../rules/entities/rule.ts
var exports_rule = {};
__export(exports_rule, {
  HTML_ENTITY_CODE_POINTS: () => HTML_ENTITY_CODE_POINTS,
  apply: () => apply,
  controls: () => controls,
  entities: () => entities,
  rule: () => rule
});

// ../rules/qti2-attribute-names/rule.ts
var exports_rule2 = {};
__export(exports_rule2, {
  KEBAB: () => KEBAB,
  apply: () => apply2,
  rule: () => rule2
});

// ../rules/identifiers/rule.ts
var exports_rule3 = {};
__export(exports_rule3, {
  CHOICES: () => CHOICES,
  DECLARATIONS: () => DECLARATIONS,
  isNCName: () => isNCName,
  plan: () => plan,
  rule: () => rule3
});

// ../rules/template-url/rule.ts
var exports_rule4 = {};
__export(exports_rule4, {
  CANONICAL_PREFIX: () => CANONICAL_PREFIX,
  PUBLISHED: () => PUBLISHED,
  oldServiceName: () => oldServiceName,
  qtiPieResolves: () => qtiPieResolves,
  rule: () => rule4
});

// ../rules/integer-lexical/rule.ts
var exports_rule5 = {};
__export(exports_rule5, {
  apply: () => apply3,
  oldReading: () => oldReading,
  rule: () => rule5
});

// ../rules/condition-and/rule.ts
var exports_rule6 = {};
__export(exports_rule6, {
  apply: () => apply4,
  rule: () => rule6
});

// ../rules/math-equal/rule.ts
var exports_rule7 = {};
__export(exports_rule7, {
  ALGEBRAIC_EQUIVALENCE: () => ALGEBRAIC_EQUIVALENCE,
  MATH_EQUAL: () => MATH_EQUAL,
  rule: () => rule7
});

// ../rules/body-close/rule.ts
var exports_rule8 = {};
__export(exports_rule8, {
  apply: () => apply5,
  rule: () => rule8
});

// ../rules/rp-placement/rule.ts
var exports_rule9 = {};
__export(exports_rule9, {
  apply: () => apply6,
  rule: () => rule9
});

// ../rules/dup-choice-within/rule.ts
var exports_rule10 = {};
__export(exports_rule10, {
  apply: () => apply7,
  rule: () => rule10
});

// ../rules/rp-declare/rule.ts
var exports_rule11 = {};
__export(exports_rule11, {
  MATCH_CORRECT: () => MATCH_CORRECT,
  apply: () => apply8,
  generatedProgram: () => generatedProgram,
  rule: () => rule11
});

// ../rules/score-from-verdict/rule.ts
var exports_rule13 = {};
__export(exports_rule13, {
  apply: () => apply10,
  rule: () => rule13
});

// ../rules/full-marks/rule.ts
var exports_rule12 = {};
__export(exports_rule12, {
  analyze: () => analyze,
  apply: () => apply9,
  feedbackOnlyMappings: () => feedbackOnlyMappings,
  feedbackOnlyResponses: () => feedbackOnlyResponses,
  graderScale: () => graderScale,
  oldFullMarks: () => oldFullMarks,
  rule: () => rule12,
  spell: () => spell,
  verdictRewrite: () => verdictRewrite
});

// ../rules/part-read/rule.ts
var exports_rule14 = {};
__export(exports_rule14, {
  apply: () => apply11,
  rule: () => rule14
});

// ../rules/null-not-correct/rule.ts
var exports_rule15 = {};
__export(exports_rule15, {
  apply: () => apply12,
  rule: () => rule15
});

// ../rules/map-no-mapping/rule.ts
var exports_rule16 = {};
__export(exports_rule16, {
  rule: () => rule16
});

// ../rules/text-entry-single/rule.ts
var exports_rule17 = {};
__export(exports_rule17, {
  apply: () => apply13,
  rule: () => rule17
});

// ../rules/multi-correct-single/rule.ts
var exports_rule18 = {};
__export(exports_rule18, {
  Unhandled: () => Unhandled,
  numericSpelling: () => numericSpelling,
  outsideRule: () => outsideRule,
  rewrite: () => rewrite,
  rule: () => rule18,
  textOf: () => textOf2,
  unhandled: () => unhandled
});

// ../rules/string-numeric/rule.ts
var exports_rule19 = {};
__export(exports_rule19, {
  apply: () => apply14,
  rule: () => rule19
});

// ../rules/empty-default/rule.ts
var exports_rule20 = {};
__export(exports_rule20, {
  apply: () => apply15,
  rule: () => rule20
});

// ../rules/case-sensitive-explicit/rule.ts
var exports_rule21 = {};
__export(exports_rule21, {
  apply: () => apply16,
  rule: () => rule21
});

// ../rules/score-decl/rule.ts
var exports_rule22 = {};
__export(exports_rule22, {
  rule: () => rule22
});

// ../rules/max-associations/rule.ts
var exports_rule23 = {};
__export(exports_rule23, {
  apply: () => apply18,
  rule: () => rule23
});

// ../rules/grader-points/rule.ts
var exports_rule24 = {};
__export(exports_rule24, {
  analyze: () => analyze2,
  apply: () => apply19,
  rule: () => rule24,
  scalingRule: () => scalingRule,
  spell: () => spell2
});

// ../rules/outside-grader-mastery/rule.ts
var exports_rule25 = {};
__export(exports_rule25, {
  apply: () => apply20,
  masteryIn: () => masteryIn,
  rule: () => rule25,
  threshold: () => threshold
});

// ../rules/match-value-list/rule.ts
var exports_rule26 = {};
__export(exports_rule26, {
  apply: () => apply21,
  rule: () => rule26
});

// ../rules/multi-correct-outside/rule.ts
var exports_rule27 = {};
__export(exports_rule27, {
  rule: () => outsideRule
});

// ../rules/ggm-image/rule.ts
var exports_rule28 = {};
__export(exports_rule28, {
  apply: () => apply22,
  rule: () => rule27
});

// ../rules/entities/rule.ts
var HTML_ENTITY_CODE_POINTS = new Map([
  ["AElig", 198],
  ["Aacute", 193],
  ["Acirc", 194],
  ["Agrave", 192],
  ["Aring", 197],
  ["Atilde", 195],
  ["Auml", 196],
  ["Ccedil", 199],
  ["ETH", 208],
  ["Eacute", 201],
  ["Ecirc", 202],
  ["Egrave", 200],
  ["Euml", 203],
  ["Iacute", 205],
  ["Icirc", 206],
  ["Igrave", 204],
  ["Iuml", 207],
  ["Ntilde", 209],
  ["Oacute", 211],
  ["Ocirc", 212],
  ["Ograve", 210],
  ["Oslash", 216],
  ["Otilde", 213],
  ["Ouml", 214],
  ["THORN", 222],
  ["Uacute", 218],
  ["Ucirc", 219],
  ["Ugrave", 217],
  ["Uuml", 220],
  ["Yacute", 221],
  ["aacute", 225],
  ["acirc", 226],
  ["aelig", 230],
  ["agrave", 224],
  ["aring", 229],
  ["atilde", 227],
  ["auml", 228],
  ["ccedil", 231],
  ["eacute", 233],
  ["ecirc", 234],
  ["egrave", 232],
  ["eth", 240],
  ["euml", 235],
  ["iacute", 237],
  ["icirc", 238],
  ["igrave", 236],
  ["iuml", 239],
  ["ntilde", 241],
  ["oacute", 243],
  ["ocirc", 244],
  ["ograve", 242],
  ["oslash", 248],
  ["otilde", 245],
  ["ouml", 246],
  ["szlig", 223],
  ["thorn", 254],
  ["uacute", 250],
  ["ucirc", 251],
  ["ugrave", 249],
  ["uuml", 252],
  ["yacute", 253],
  ["yuml", 255],
  ["copy", 169],
  ["reg", 174],
  ["nbsp", 160],
  ["iexcl", 161],
  ["cent", 162],
  ["pound", 163],
  ["curren", 164],
  ["yen", 165],
  ["brvbar", 166],
  ["sect", 167],
  ["uml", 168],
  ["ordf", 170],
  ["laquo", 171],
  ["not", 172],
  ["shy", 173],
  ["macr", 175],
  ["deg", 176],
  ["plusmn", 177],
  ["sup1", 185],
  ["sup2", 178],
  ["sup3", 179],
  ["acute", 180],
  ["micro", 181],
  ["para", 182],
  ["middot", 183],
  ["cedil", 184],
  ["ordm", 186],
  ["raquo", 187],
  ["frac14", 188],
  ["frac12", 189],
  ["frac34", 190],
  ["iquest", 191],
  ["times", 215],
  ["divide", 247],
  ["OElig", 338],
  ["oelig", 339],
  ["Scaron", 352],
  ["scaron", 353],
  ["Yuml", 376],
  ["fnof", 402],
  ["circ", 710],
  ["tilde", 732],
  ["Alpha", 913],
  ["Beta", 914],
  ["Gamma", 915],
  ["Delta", 916],
  ["Epsilon", 917],
  ["Zeta", 918],
  ["Eta", 919],
  ["Theta", 920],
  ["Iota", 921],
  ["Kappa", 922],
  ["Lambda", 923],
  ["Mu", 924],
  ["Nu", 925],
  ["Xi", 926],
  ["Omicron", 927],
  ["Pi", 928],
  ["Rho", 929],
  ["Sigma", 931],
  ["Tau", 932],
  ["Upsilon", 933],
  ["Phi", 934],
  ["Chi", 935],
  ["Psi", 936],
  ["Omega", 937],
  ["alpha", 945],
  ["beta", 946],
  ["gamma", 947],
  ["delta", 948],
  ["epsilon", 949],
  ["zeta", 950],
  ["eta", 951],
  ["theta", 952],
  ["iota", 953],
  ["kappa", 954],
  ["lambda", 955],
  ["mu", 956],
  ["nu", 957],
  ["xi", 958],
  ["omicron", 959],
  ["pi", 960],
  ["rho", 961],
  ["sigmaf", 962],
  ["sigma", 963],
  ["tau", 964],
  ["upsilon", 965],
  ["phi", 966],
  ["chi", 967],
  ["psi", 968],
  ["omega", 969],
  ["thetasym", 977],
  ["upsih", 978],
  ["piv", 982],
  ["ensp", 8194],
  ["emsp", 8195],
  ["thinsp", 8201],
  ["zwnj", 8204],
  ["zwj", 8205],
  ["lrm", 8206],
  ["rlm", 8207],
  ["ndash", 8211],
  ["mdash", 8212],
  ["lsquo", 8216],
  ["rsquo", 8217],
  ["sbquo", 8218],
  ["ldquo", 8220],
  ["rdquo", 8221],
  ["bdquo", 8222],
  ["dagger", 8224],
  ["Dagger", 8225],
  ["bull", 8226],
  ["hellip", 8230],
  ["permil", 8240],
  ["prime", 8242],
  ["Prime", 8243],
  ["lsaquo", 8249],
  ["rsaquo", 8250],
  ["oline", 8254],
  ["frasl", 8260],
  ["euro", 8364],
  ["image", 8465],
  ["weierp", 8472],
  ["real", 8476],
  ["trade", 8482],
  ["alefsym", 8501],
  ["larr", 8592],
  ["uarr", 8593],
  ["rarr", 8594],
  ["darr", 8595],
  ["harr", 8596],
  ["crarr", 8629],
  ["lArr", 8656],
  ["uArr", 8657],
  ["rArr", 8658],
  ["dArr", 8659],
  ["hArr", 8660],
  ["forall", 8704],
  ["part", 8706],
  ["exist", 8707],
  ["empty", 8709],
  ["nabla", 8711],
  ["isin", 8712],
  ["notin", 8713],
  ["ni", 8715],
  ["prod", 8719],
  ["sum", 8721],
  ["minus", 8722],
  ["lowast", 8727],
  ["radic", 8730],
  ["prop", 8733],
  ["infin", 8734],
  ["ang", 8736],
  ["and", 8743],
  ["or", 8744],
  ["cap", 8745],
  ["cup", 8746],
  ["int", 8747],
  ["there4", 8756],
  ["sim", 8764],
  ["cong", 8773],
  ["asymp", 8776],
  ["ne", 8800],
  ["equiv", 8801],
  ["le", 8804],
  ["ge", 8805],
  ["sub", 8834],
  ["sup", 8835],
  ["nsub", 8836],
  ["sube", 8838],
  ["supe", 8839],
  ["oplus", 8853],
  ["otimes", 8855],
  ["perp", 8869],
  ["sdot", 8901],
  ["lceil", 8968],
  ["rceil", 8969],
  ["lfloor", 8970],
  ["rfloor", 8971],
  ["lang", 9001],
  ["rang", 9002],
  ["loz", 9674],
  ["spades", 9824],
  ["clubs", 9827],
  ["hearts", 9829],
  ["diams", 9830]
]);
var ENTITY_REFERENCE = /&([A-Za-z][A-Za-z0-9]*);/y;
function entities(xml) {
  const end = xml.length;
  const find = (needle, from) => {
    const at = xml.indexOf(needle, from);
    return at === -1 ? end : at;
  };
  const past = (terminator, length) => terminator === end ? end : terminator + length;
  let out = "";
  let copied = 0;
  let ampersand = find("&", 0);
  let bang = find("<!", 0);
  let question = find("<?", 0);
  while (ampersand < end || bang < end || question < end) {
    let resume;
    if (bang < ampersand && bang < question) {
      if (xml.startsWith("<!--", bang))
        resume = past(find("-->", bang + 4), 3);
      else if (xml.startsWith("<![CDATA[", bang))
        resume = past(find("]]>", bang + 9), 3);
      else if (xml.startsWith("<!DOCTYPE", bang))
        return null;
      else
        resume = bang + 2;
    } else if (question < ampersand) {
      resume = past(find("?>", question + 2), 2);
    } else {
      resume = ampersand + 1;
      ENTITY_REFERENCE.lastIndex = ampersand;
      const name = ENTITY_REFERENCE.exec(xml)?.[1] ?? "";
      const codePoint = HTML_ENTITY_CODE_POINTS.get(name);
      if (codePoint !== undefined) {
        out += `${xml.slice(copied, ampersand)}&#${codePoint};`;
        copied = ampersand + name.length + 2;
        resume = copied;
      }
    }
    if (ampersand < resume)
      ampersand = find("&", resume);
    if (bang < resume)
      bang = find("<!", resume);
    if (question < resume)
      question = find("<?", resume);
  }
  return copied === 0 ? null : out + xml.slice(copied);
}
var CONTROL = /[\x00-\x08\x0B\x0C\x0E-\x1F]/g;
function controls(xml) {
  CONTROL.lastIndex = 0;
  return CONTROL.test(xml) ? xml.replace(CONTROL, "") : null;
}
function apply(xml) {
  const c = controls(xml);
  const e = entities(c ?? xml);
  return e ?? c;
}
var rule = {
  id: "entities",
  clause: "XML 1.0 §2.2 Char and §4.1 WFC Entity Declared (a QTI 3.0.1 item is an XML 1.0 document; the QTI XSD declares no entities): C0 controls deleted, an HTML name becomes the §4.1 character reference to its code point",
  apply
};

// ../rules/full-marks/xml.ts
var NAME = /[A-Za-z_:À-￿][-A-Za-z0-9_:.·À-￿]*/y;
var SPACE = /[ \t\r\n]*/y;
var decode = (raw) => {
  if (!raw.includes("&"))
    return raw;
  let bad = false;
  const out = raw.replace(/&(#x[0-9A-Fa-f]+|#[0-9]+|[A-Za-z][A-Za-z0-9]*);|&/g, (m, body) => {
    if (body === undefined) {
      bad = true;
      return m;
    }
    if (body[0] === "#") {
      const cp = body[1] === "x" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      if (!(cp >= 0 && cp <= 1114111)) {
        bad = true;
        return m;
      }
      return String.fromCodePoint(cp);
    }
    switch (body) {
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "amp":
        return "&";
      case "quot":
        return '"';
      case "apos":
        return "'";
      default:
        bad = true;
        return m;
    }
  });
  return bad ? undefined : out;
};
function parseXml(xml) {
  let i = 0;
  const n = xml.length;
  let root;
  let cur;
  while (i < n) {
    const lt = xml.indexOf("<", i);
    const textEnd = lt === -1 ? n : lt;
    if (textEnd > i) {
      const raw = xml.slice(i, textEnd);
      if (cur) {
        const t = decode(raw);
        if (t === undefined)
          return;
        cur.text += t;
      } else if (raw.trim() !== "")
        return;
    }
    if (lt === -1)
      break;
    i = lt;
    if (xml.startsWith("<!--", i)) {
      const e = xml.indexOf("-->", i + 4);
      if (e === -1)
        return;
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<![CDATA[", i)) {
      const e = xml.indexOf("]]>", i + 9);
      if (e === -1 || !cur)
        return;
      cur.text += xml.slice(i + 9, e);
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<?", i)) {
      const e = xml.indexOf("?>", i + 2);
      if (e === -1)
        return;
      i = e + 2;
      continue;
    }
    if (xml.startsWith("<!", i))
      return;
    if (xml[i + 1] === "/") {
      NAME.lastIndex = i + 2;
      const m = NAME.exec(xml);
      if (!m || !cur || m[0] !== cur.name)
        return;
      SPACE.lastIndex = i + 2 + m[0].length;
      SPACE.exec(xml);
      if (xml[SPACE.lastIndex] !== ">")
        return;
      i = SPACE.lastIndex + 1;
      cur.end = i;
      cur = cur.parent;
      continue;
    }
    NAME.lastIndex = i + 1;
    const m = NAME.exec(xml);
    if (!m)
      return;
    const name = m[0];
    let j = i + 1 + name.length;
    let attrsEnd = j;
    const attrs = [];
    let selfClosing = false;
    for (;; ) {
      SPACE.lastIndex = j;
      SPACE.exec(xml);
      const spaced = SPACE.lastIndex > j;
      j = SPACE.lastIndex;
      if (xml[j] === ">") {
        j += 1;
        break;
      }
      if (xml[j] === "/" && xml[j + 1] === ">") {
        j += 2;
        selfClosing = true;
        break;
      }
      if (!spaced)
        return;
      NAME.lastIndex = j;
      const a = NAME.exec(xml);
      if (!a)
        return;
      const aStart = j;
      j += a[0].length;
      SPACE.lastIndex = j;
      SPACE.exec(xml);
      j = SPACE.lastIndex;
      if (xml[j] !== "=")
        return;
      SPACE.lastIndex = j + 1;
      SPACE.exec(xml);
      j = SPACE.lastIndex;
      const q = xml[j];
      if (q !== '"' && q !== "'")
        return;
      const close = xml.indexOf(q, j + 1);
      if (close === -1)
        return;
      const rawValue = xml.slice(j + 1, close);
      if (rawValue.includes("<"))
        return;
      const value = decode(rawValue);
      if (value === undefined)
        return;
      if (attrs.some((x) => x.name === a[0]))
        return;
      attrs.push({ name: a[0], value: value.replace(/[\t\r\n]/g, " "), start: aStart, valueStart: j + 1, valueEnd: close });
      j = close + 1;
      attrsEnd = j;
    }
    const colon = name.indexOf(":");
    const el = { name, local: colon === -1 ? name : name.slice(colon + 1), attrs, children: [], start: i, attrsEnd, end: -1, text: "", parent: cur };
    if (cur)
      cur.children.push(el);
    else if (root)
      return;
    else
      root = el;
    if (!selfClosing)
      cur = el;
    else
      el.end = j;
    i = j;
  }
  return cur === undefined ? root : undefined;
}
var attr = (el, name) => el.attrs.find((a) => a.name === name)?.value;
function* descendants(el) {
  for (const c of el.children) {
    yield c;
    yield* descendants(c);
  }
}

// ../rules/qti2-attribute-names/rule.ts
var KEBAB = [
  "response-identifier",
  "max-choices",
  "min-choices",
  "expected-length",
  "expected-lines",
  "pattern-mask",
  "placeholder-text",
  "outcome-identifier",
  "show-hide",
  "time-dependent"
];
var AREA_READERS = new Set(["qti-select-point-interaction", "qti-position-object-interaction"]);
var camel = (k) => k.replace(/-([a-z0-9])/g, (_m, c) => c.toUpperCase());
var FROM_CAMEL = new Map(KEBAB.map((k) => [camel(k), k]));
var PREFILTER = new RegExp(`\\s(${[...FROM_CAMEL.keys()].join("|")})\\s*=`);
function apply2(xml) {
  if (!PREFILTER.test(xml))
    return null;
  const root = parseXml(xml);
  if (!root || root.local !== "qti-assessment-item")
    return null;
  const edits = [];
  for (const el of [root, ...descendants(root)]) {
    if (!el.local.startsWith("qti-"))
      continue;
    for (const a of el.attrs) {
      const kebab = FROM_CAMEL.get(a.name);
      if (kebab === undefined || el.attrs.some((b) => b.name === kebab))
        continue;
      if (kebab === "response-identifier" && AREA_READERS.has(el.local))
        continue;
      edits.push({ at: a.start, len: a.name.length, name: kebab });
    }
  }
  if (edits.length === 0)
    return null;
  edits.sort((x, y) => x.at - y.at);
  let out = "", from = 0;
  for (const e of edits) {
    out += xml.slice(from, e.at) + e.name;
    from = e.at + e.len;
  }
  return out + xml.slice(from);
}
var rule2 = {
  id: "qti2-attribute-names",
  clause: "QTI 3.0.1 ASI XSD (imsqti_asiv3p0p1_v1p0.xsd): every multi-word attribute is named in kebab case",
  apply: apply2,
  path: "content"
};

// ../rules/identifiers/scan.ts
var PREDEFINED = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
var codePointOf = (ref) => ref[1] === "x" || ref[1] === "X" ? parseInt(ref.slice(2), 16) : parseInt(ref.slice(1), 10);
var characterOf = (ref, m) => {
  const cp = codePointOf(ref);
  return cp >= 0 && cp <= 1114111 ? String.fromCodePoint(cp) : m;
};
var decode2 = (raw) => raw.indexOf("&") === -1 ? raw : raw.replace(/&(#x[0-9A-Fa-f]+|#[0-9]+|[A-Za-z][A-Za-z0-9]*);/g, (m, ref) => ref[0] === "#" ? characterOf(ref, m) : PREDEFINED[ref] ?? m);
var NAME2 = /[^\s/>=]+/y;
var ATTR = /\s*([^\s/>=]+)\s*=\s*("([^"]*)"|'([^']*)')/y;
var TAG_END = /\s*(\/?)>/y;
function scan(xml) {
  const out = [];
  const stack = [];
  let i = 0;
  let textFrom = -1;
  while (true) {
    const lt = xml.indexOf("<", i);
    if (lt === -1)
      break;
    if (xml.startsWith("<!--", lt)) {
      const e = xml.indexOf("-->", lt + 4);
      if (e === -1)
        return null;
      i = e + 3;
      textFrom = -1;
      continue;
    }
    if (xml.startsWith("<![CDATA[", lt)) {
      const e = xml.indexOf("]]>", lt + 9);
      if (e === -1)
        return null;
      i = e + 3;
      textFrom = -1;
      continue;
    }
    if (xml.startsWith("<?", lt)) {
      const e = xml.indexOf("?>", lt + 2);
      if (e === -1)
        return null;
      i = e + 2;
      textFrom = -1;
      continue;
    }
    if (xml.startsWith("<!", lt)) {
      let depth = 0;
      let j = lt + 2;
      for (;j < xml.length; j++) {
        const c = xml[j];
        if (c === "[")
          depth++;
        else if (c === "]")
          depth--;
        else if (c === ">" && depth <= 0)
          break;
      }
      i = j + 1;
      textFrom = -1;
      continue;
    }
    if (xml[lt + 1] === "/") {
      NAME2.lastIndex = lt + 2;
      const m = NAME2.exec(xml);
      if (!m)
        return null;
      const top = stack.pop();
      if (!top || top.name !== m[0])
        return null;
      if (textFrom !== -1)
        top.text = { start: textFrom, end: lt, value: decode2(xml.slice(textFrom, lt)) };
      const gt = xml.indexOf(">", lt);
      if (gt === -1)
        return null;
      i = gt + 1;
      top.close = i;
      textFrom = -1;
      continue;
    }
    NAME2.lastIndex = lt + 1;
    const m = NAME2.exec(xml);
    if (!m)
      return null;
    const name = m[0];
    const attrs = new Map;
    let j = NAME2.lastIndex;
    while (true) {
      ATTR.lastIndex = j;
      const a = ATTR.exec(xml);
      if (!a)
        break;
      const quoted = a[3] ?? a[4] ?? "";
      const end = ATTR.lastIndex - 1;
      attrs.set(a[1], { name: a[1], start: end - quoted.length, end, value: decode2(quoted) });
      j = ATTR.lastIndex;
    }
    TAG_END.lastIndex = j;
    const t = TAG_END.exec(xml);
    if (!t)
      return null;
    const colon = name.indexOf(":");
    const el = {
      name,
      local: colon === -1 ? name : name.slice(colon + 1),
      attrs,
      parent: stack[stack.length - 1] ?? null,
      text: null,
      index: out.length,
      open: lt,
      openEnd: TAG_END.lastIndex,
      close: TAG_END.lastIndex
    };
    out.push(el);
    i = TAG_END.lastIndex;
    if (t[1] === "/") {
      el.text = { start: i, end: i, value: "" };
      textFrom = -1;
    } else {
      stack.push(el);
      textFrom = i;
    }
  }
  return stack.length === 0 && out.length > 0 ? out : null;
}
function ancestor(el, test) {
  for (let e = el;e; e = e.parent)
    if (test(e.local))
      return e;
  return null;
}

// ../rules/identifiers/rule.ts
var NAME_START = "A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\u{10000}-\\u{EFFFF}";
var NAME_CHAR = NAME_START + "\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040";
var NCNAME = new RegExp(`^[${NAME_START}][${NAME_CHAR}]*$`, "u");
var isNCName = (s) => NCNAME.test(s);
var collapsed = (s) => s.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "");
var CHOICES = new Set([
  "qti-simple-choice",
  "qti-inline-choice",
  "qti-hottext",
  "qti-gap",
  "qti-gap-text",
  "qti-gap-img",
  "qti-hotspot-choice",
  "qti-associable-hotspot",
  "qti-simple-associable-choice"
]);
var DECLARATIONS = new Set([
  "qti-response-declaration",
  "qti-outcome-declaration",
  "qti-template-declaration",
  "qti-context-declaration"
]);
var READS = new Set(["qti-variable", "qti-correct", "qti-default", "qti-map-response", "qti-map-response-point"]);
var BUILT_IN = new Set(["completionStatus", "numAttempts", "duration"]);
var TEXT_INTERACTIONS = new Set(["qti-text-entry-interaction", "qti-extended-text-interaction"]);
var FIXED_BINDING = {
  "qti-media-interaction": { card: "single", base: "integer" },
  "qti-end-attempt-interaction": { card: "single", base: "boolean" }
};
var BINDS = {
  "qti-text-entry-interaction": { cards: ["single"], bases: ["string", "integer", "float"] },
  "qti-extended-text-interaction": { cards: ["single", "multiple", "ordered"], bases: ["string", "integer", "float"] },
  "qti-choice-interaction": { cards: ["single", "multiple"], bases: ["identifier"] },
  "qti-inline-choice-interaction": { cards: ["single"], bases: ["identifier"] },
  "qti-hottext-interaction": { cards: ["single", "multiple"], bases: ["identifier"] },
  "qti-hotspot-interaction": { cards: ["single", "multiple"], bases: ["identifier"] },
  "qti-media-interaction": { cards: ["single"], bases: ["integer"] }
};
function invalidIdentifiers(els) {
  let n = 0;
  for (const e of els) {
    const id = e.attrs.get("identifier")?.value;
    if (id !== undefined && (CHOICES.has(e.local) || DECLARATIONS.has(e.local) || READS.has(e.local)) && !isNCName(collapsed(id)))
      n++;
    const r = e.attrs.get("response-identifier")?.value;
    if (r !== undefined && e.local.endsWith("-interaction") && !isNCName(collapsed(r)))
      n++;
  }
  return n;
}
var within = (e, top) => {
  for (let p = e.parent;p; p = p.parent)
    if (p === top)
      return true;
  return false;
};
function plan(xml) {
  const els = scan(xml);
  if (!els)
    return { edits: [], fixes: new Set, notes: ["unreadable"] };
  const edits = new Map;
  const edit = (e) => edits.set(e.start, e);
  const fixes = new Set;
  const notes = [];
  const decls = new Map;
  for (const e of els)
    if (DECLARATIONS.has(e.local)) {
      const id = e.attrs.get("identifier");
      if (id)
        decls.set(collapsed(id.value), e);
    }
  const interactions = els.filter((e) => e.local.endsWith("-interaction") && e.attrs.has("response-identifier"));
  const boundBy = new Map;
  for (const i of interactions) {
    const r = collapsed(i.attrs.get("response-identifier").value);
    boundBy.set(r, [...boundBy.get(r) ?? [], i]);
  }
  const retyped = new Set;
  for (const [id, d] of decls) {
    if (d.local !== "qti-response-declaration" || d.attrs.get("base-type")?.value !== "identifier")
      continue;
    const by = boundBy.get(id) ?? [];
    if (by.length === 0 || !by.every((i) => TEXT_INTERACTIONS.has(i.local)))
      continue;
    retyped.add(id);
    const bt = d.attrs.get("base-type");
    edit({ start: bt.start, end: bt.end, text: "string" });
    fixes.add("text-response");
    for (const v of els)
      if (v.local === "qti-value" && ancestor(v.parent, (l) => DECLARATIONS.has(l)) === d) {
        const vb = v.attrs.get("base-type");
        if (vb?.value === "identifier")
          edit({ start: vb.start, end: vb.end, text: "string" });
      }
  }
  if (retyped.size)
    for (const e of els) {
      if (e.local !== "qti-variable" && e.local !== "qti-correct" || !e.parent)
        continue;
      if (!retyped.has(collapsed(e.attrs.get("identifier")?.value ?? "")))
        continue;
      for (const b of els)
        if (b.local === "qti-base-value" && b.attrs.get("base-type")?.value === "identifier" && within(b, e.parent)) {
          const bt = b.attrs.get("base-type");
          edit({ start: bt.start, end: bt.end, text: "string" });
        }
    }
  if (retyped.size)
    for (const [id, d] of decls) {
      if (d.local !== "qti-outcome-declaration" || d.attrs.get("base-type")?.value !== "identifier")
        continue;
      const setters = els.filter((e) => e.local === "qti-set-outcome-value" && collapsed(e.attrs.get("identifier")?.value ?? "") === id);
      const exprs = setters.map((e) => els.find((c) => c.parent === e));
      if (!setters.length || !exprs.every((x) => x && x.local === "qti-variable" && retyped.has(collapsed(x.attrs.get("identifier")?.value ?? ""))))
        continue;
      const bt = d.attrs.get("base-type");
      edit({ start: bt.start, end: bt.end, text: "string" });
    }
  const newDecls = [];
  const unbound = [...decls].filter(([id, d]) => d.local === "qti-response-declaration" && !boundBy.has(id));
  const undeclaredBinders = interactions.filter((j) => !decls.has(collapsed(j.attrs.get("response-identifier").value)));
  for (const i of undeclaredBinders) {
    const a = i.attrs.get("response-identifier");
    const x = collapsed(a.value);
    const fits = (d) => {
      const b = BINDS[i.local];
      return b !== undefined && b.cards.includes(d.attrs.get("cardinality")?.value ?? "") && b.bases.includes(retyped.has(collapsed(d.attrs.get("identifier").value)) ? "string" : d.attrs.get("base-type")?.value ?? "");
    };
    const merges = unbound.length === 1 && [x, unbound[0][0]].every((id) => els.some((e) => READS.has(e.local) && collapsed(e.attrs.get("identifier")?.value ?? "") === id));
    if (unbound.length === 1 && undeclaredBinders.length === 1 && fits(unbound[0][1]) && !merges) {
      edit({ start: a.start, end: a.end, text: unbound[0][0] });
      for (const e of els) {
        const read = READS.has(e.local) ? e.attrs.get("identifier") : undefined;
        if (read !== undefined && collapsed(read.value) === x)
          edit({ start: read.start, end: read.end, text: unbound[0][0] });
      }
      fixes.add("rebind");
    } else if (FIXED_BINDING[i.local] && isNCName(x) && !newDecls.some((n) => n.includes(`identifier="${x}"`))) {
      const t = FIXED_BINDING[i.local];
      newDecls.push(`<qti-response-declaration identifier="${x}" cardinality="${t.card}" base-type="${t.base}"/>`);
      fixes.add("declare-response");
    } else
      notes.push(`interaction-binds-undeclared ${i.local} ${JSON.stringify(x)}`);
  }
  const out = [...edits.values()];
  if (newDecls.length) {
    const root = els[0];
    const anchor = [...els].reverse().find((e) => e.parent === root && e.local === "qti-response-declaration") ?? [...els].reverse().find((e) => e.parent === root && e.local === "qti-context-declaration");
    const ref = anchor ?? els.find((e) => e.parent === root);
    const indent = ref ? /[\t\n\r ]*$/.exec(xml.slice(0, ref.open))[0] : `
`;
    const at = anchor ? anchor.close : root.openEnd;
    out.push({ start: at, end: at, text: newDecls.map((t) => indent + t).join("") });
  }
  const bad = invalidIdentifiers(els);
  if (bad)
    notes.push(`invalid-identifiers ${bad}`);
  for (const e of els) {
    if (!READS.has(e.local))
      continue;
    const x = collapsed(e.attrs.get("identifier")?.value ?? "");
    if (!decls.has(x) && !BUILT_IN.has(x))
      notes.push(`reads-undeclared ${e.local} ${x}`);
  }
  return { edits: out, fixes, notes };
}
function splice(xml, edits) {
  const sorted = [...edits].sort((a, b) => a.start - b.start || a.end - b.end);
  let out = "";
  let at = 0;
  for (const e of sorted) {
    if (e.start < at)
      throw new Error("overlapping edits");
    out += xml.slice(at, e.start) + e.text;
    at = e.end;
  }
  return out + xml.slice(at);
}
var rule3 = {
  id: "identifiers",
  clause: "QTI 3.0.1 IM §2.2.2 (variables declared), §5.162/§5.55/§5.92/§5.53 (the base types each interaction binds); XSD §4.7.6 IdentifierDType",
  apply(xml) {
    const out = splice(xml, plan(xml).edits);
    return out === xml ? null : out;
  }
};

// ../rules/template-url/rule.ts
var CANONICAL_PREFIX = "https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/";
var QTI3_PREFIXES = [CANONICAL_PREFIX, "https://www.imsglobal.org/question/qti_v3p0/rptemplates/"];
var PUBLISHED = new Set([
  "match_correct",
  "map_response",
  "map_response_point",
  "CC2_match",
  "CC2_match_basic",
  "CC2_map_response"
]);
var collapse = (s) => s.replace(/[\t\n\r ]+/g, " ").trim();
var qtiPieResolves = (raw) => {
  const w = collapse(raw);
  for (const p of QTI3_PREFIXES) {
    if (!w.startsWith(p))
      continue;
    const file = w.slice(p.length);
    return PUBLISHED.has(file.endsWith(".xml") ? file.slice(0, -4) : file);
  }
  return false;
};
var oldServiceName = (raw) => raw.trim().replace(/^.*\//, "").replace(/\.xml$/, "");
var START = /<((?:[A-Za-z_][\w.-]*:)?)qti-response-processing(?=[\s/>])/g;
var ATTR2 = /([^\s=/>]+)\s*=\s*("([^"]*)"|'([^']*)')/y;
var SPACE2 = /\s*/y;
function scanStartTag(xml, from) {
  let i = from;
  let template;
  for (;; ) {
    SPACE2.lastIndex = i;
    SPACE2.exec(xml);
    i = SPACE2.lastIndex;
    if (xml.startsWith("/>", i))
      return { end: i + 2, selfClosing: true, template };
    if (xml[i] === ">")
      return { end: i + 1, selfClosing: false, template };
    ATTR2.lastIndex = i;
    const m = ATTR2.exec(xml);
    if (m === null)
      return;
    if (m[1] === "template") {
      const value = m[3] ?? m[4];
      const start = m.index + m[0].length - 1 - value.length;
      template = { start, end: start + value.length, value };
    }
    i = ATTR2.lastIndex;
  }
}
function hasChildElement(xml, from, prefix) {
  const close = `</${prefix}qti-response-processing`;
  let i = from;
  for (;; ) {
    const lt = xml.indexOf("<", i);
    if (lt < 0)
      return;
    if (xml.startsWith(close, lt))
      return false;
    if (xml.startsWith("<!--", lt)) {
      const e = xml.indexOf("-->", lt + 4);
      if (e < 0)
        return;
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<?", lt)) {
      const e = xml.indexOf("?>", lt + 2);
      if (e < 0)
        return;
      i = e + 2;
      continue;
    }
    if (xml.startsWith("<![CDATA[", lt)) {
      const e = xml.indexOf("]]>", lt + 9);
      if (e < 0)
        return;
      i = e + 3;
      continue;
    }
    return true;
  }
}
var rule4 = {
  id: "template-url",
  clause: "QTI 3.0.1 IM §2.5.1 (Response Processing Templates: the six published templates' URIs under https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/), XSD imsqti_asiv3p0p1_v1p0 ResponseProcessingDType @template (xs:anyURI)",
  apply(xml) {
    const edits = [];
    for (const m of xml.matchAll(START)) {
      const tag = scanStartTag(xml, m.index + m[0].length);
      if (tag === undefined || tag.template === undefined)
        continue;
      const { value } = tag.template;
      if (qtiPieResolves(value))
        continue;
      const name = oldServiceName(value);
      if (!PUBLISHED.has(name))
        continue;
      if (!tag.selfClosing && hasChildElement(xml, tag.end, m[1]) !== false)
        continue;
      edits.push({ start: tag.template.start, end: tag.template.end, text: `${CANONICAL_PREFIX}${name}.xml` });
    }
    if (edits.length === 0)
      return null;
    let out = "";
    let at = 0;
    for (const e of edits) {
      out += xml.slice(at, e.start) + e.text;
      at = e.end;
    }
    return out + xml.slice(at);
  }
};

// ../rules/integer-lexical/scan.ts
var isSpace = (c) => c === " " || c === "\t" || c === `
` || c === "\r";
function tags(xml) {
  const out = [];
  const open = [];
  let i = 0;
  for (;; ) {
    const lt = xml.indexOf("<", i);
    if (lt < 0)
      break;
    const skip = (prefix, close) => {
      if (!xml.startsWith(prefix, lt))
        return null;
      const e = xml.indexOf(close, lt + prefix.length);
      return e < 0 ? -1 : e + close.length;
    };
    const skipped = skip("<!--", "-->") ?? skip("<![CDATA[", "]]>") ?? skip("<?", "?>") ?? skip("<!", ">");
    if (skipped !== null) {
      if (skipped < 0)
        return null;
      i = skipped;
      continue;
    }
    let j = lt + 1;
    const isEnd = xml[j] === "/";
    if (isEnd)
      j++;
    const nameAt = j;
    while (j < xml.length && !isSpace(xml[j]) && xml[j] !== "/" && xml[j] !== ">" && xml[j] !== "<")
      j++;
    const name = xml.slice(nameAt, j);
    if (name === "")
      return null;
    const attrsAt = j;
    let quote = "";
    while (j < xml.length) {
      const c = xml[j];
      if (quote) {
        if (c === quote)
          quote = "";
      } else if (c === '"' || c === "'")
        quote = c;
      else if (c === ">" || c === "<")
        break;
      j++;
    }
    if (j >= xml.length || xml[j] !== ">")
      return null;
    const empty = !isEnd && xml[j - 1] === "/" && j - 1 >= attrsAt;
    const attrs = xml.slice(attrsAt, empty ? j - 1 : j);
    const tag = { kind: isEnd ? "end" : empty ? "empty" : "start", name, attrs, start: lt, end: j + 1 };
    if (isEnd) {
      if (open.pop() !== name || attrs.trim() !== "")
        return null;
    } else if (!empty)
      open.push(name);
    out.push(tag);
    i = j + 1;
  }
  return open.length === 0 ? out : null;
}
function attribute(attrs, name) {
  let j = 0;
  while (j < attrs.length) {
    while (j < attrs.length && isSpace(attrs[j]))
      j++;
    const at = j;
    while (j < attrs.length && attrs[j] !== "=" && !isSpace(attrs[j]))
      j++;
    const key = attrs.slice(at, j);
    while (j < attrs.length && isSpace(attrs[j]))
      j++;
    if (attrs[j] !== "=") {
      if (key === "")
        return;
      continue;
    }
    j++;
    while (j < attrs.length && isSpace(attrs[j]))
      j++;
    const q = attrs[j];
    if (q !== '"' && q !== "'")
      return;
    const e = attrs.indexOf(q, j + 1);
    if (e < 0)
      return;
    if (key === name)
      return attrs.slice(j + 1, e);
    j = e + 1;
  }
  return;
}

// ../rules/integer-lexical/rule.ts
var NUMERIC = new Set(["qti-equal", "qti-equal-rounded", "qti-gt", "qti-lt", "qti-gte", "qti-lte"]);
var LEXICAL = /^[ \t\r\n]*[+-]?[0-9]+[ \t\r\n]*$/;
function oldReading(text) {
  const n = parseInt(text, 10);
  if (!Number.isSafeInteger(n))
    return null;
  return String(n === 0 ? 0 : n);
}
function apply3(xml) {
  const all = tags(xml);
  if (all === null)
    return null;
  const edits = [];
  const parents = [];
  for (let k = 0;k < all.length; k++) {
    const t = all[k];
    if (t.kind === "end") {
      parents.pop();
      continue;
    }
    if (t.kind === "empty")
      continue;
    const close = all[k + 1];
    if (t.name === "qti-base-value" && close?.kind === "end" && attribute(t.attrs, "base-type") === "integer" && NUMERIC.has(parents.at(-1) ?? "")) {
      const text = xml.slice(t.end, close.start);
      if (!text.includes("<") && !text.includes("&") && !LEXICAL.test(text)) {
        const read = oldReading(text);
        if (read !== null)
          edits.push([t.end, close.start, read]);
      }
    }
    parents.push(t.name);
  }
  if (edits.length === 0)
    return null;
  let out = "", at = 0;
  for (const [a, b, s] of edits) {
    out += xml.slice(at, a) + s;
    at = b;
  }
  return out + xml.slice(at);
}
var rule5 = {
  id: "integer-lexical",
  clause: "QTI 3.0.1 IM 6.9.2 baseValue; XSD 1.1 Part 2 xs:integer lexical space [+-]?[0-9]+",
  apply: apply3,
  path: "content"
};

// ../rules/condition-and/scan.ts
var isSpace2 = (c) => c === " " || c === "\t" || c === `
` || c === "\r";
function tags2(xml) {
  const out = [];
  const open = [];
  let i = 0;
  for (;; ) {
    const lt = xml.indexOf("<", i);
    if (lt < 0)
      break;
    const skip = (prefix, close) => {
      if (!xml.startsWith(prefix, lt))
        return null;
      const e = xml.indexOf(close, lt + prefix.length);
      return e < 0 ? -1 : e + close.length;
    };
    const skipped = skip("<!--", "-->") ?? skip("<![CDATA[", "]]>") ?? skip("<?", "?>") ?? skip("<!", ">");
    if (skipped !== null) {
      if (skipped < 0)
        return null;
      i = skipped;
      continue;
    }
    let j = lt + 1;
    const isEnd = xml[j] === "/";
    if (isEnd)
      j++;
    const nameAt = j;
    while (j < xml.length && !isSpace2(xml[j]) && xml[j] !== "/" && xml[j] !== ">" && xml[j] !== "<")
      j++;
    const name = xml.slice(nameAt, j);
    if (name === "")
      return null;
    const attrsAt = j;
    let quote = "";
    while (j < xml.length) {
      const c = xml[j];
      if (quote) {
        if (c === quote)
          quote = "";
      } else if (c === '"' || c === "'")
        quote = c;
      else if (c === ">" || c === "<")
        break;
      j++;
    }
    if (j >= xml.length || xml[j] !== ">")
      return null;
    const empty = !isEnd && xml[j - 1] === "/" && j - 1 >= attrsAt;
    const attrs = xml.slice(attrsAt, empty ? j - 1 : j);
    const tag = { kind: isEnd ? "end" : empty ? "empty" : "start", name, attrs, start: lt, end: j + 1 };
    if (isEnd) {
      if (open.pop() !== name || attrs.trim() !== "")
        return null;
    } else if (!empty)
      open.push(name);
    out.push(tag);
    i = j + 1;
  }
  return open.length === 0 ? out : null;
}
function attribute2(attrs, name) {
  let j = 0;
  while (j < attrs.length) {
    while (j < attrs.length && isSpace2(attrs[j]))
      j++;
    const at = j;
    while (j < attrs.length && attrs[j] !== "=" && !isSpace2(attrs[j]))
      j++;
    const key = attrs.slice(at, j);
    while (j < attrs.length && isSpace2(attrs[j]))
      j++;
    if (attrs[j] !== "=") {
      if (key === "")
        return;
      continue;
    }
    j++;
    while (j < attrs.length && isSpace2(attrs[j]))
      j++;
    const q = attrs[j];
    if (q !== '"' && q !== "'")
      return;
    const e = attrs.indexOf(q, j + 1);
    if (e < 0)
      return;
    if (key === name)
      return attrs.slice(j + 1, e);
    j = e + 1;
  }
  return;
}

// ../rules/condition-and/rule.ts
var BOOLEAN = new Set([
  "qti-match",
  "qti-string-match",
  "qti-pattern-match",
  "qti-substring",
  "qti-equal",
  "qti-equal-rounded",
  "qti-gt",
  "qti-lt",
  "qti-gte",
  "qti-lte",
  "qti-and",
  "qti-or",
  "qti-not",
  "qti-member",
  "qti-contains",
  "qti-is-null",
  "qti-inside",
  "qti-any-n",
  "qti-duration-lt",
  "qti-duration-gte"
]);
var PURE = new Set([...BOOLEAN, "qti-variable", "qti-correct", "qti-base-value", "qti-null"]);
var BRANCH = new Set(["qti-response-if", "qti-response-else-if"]);
var RULES = new Set(["qti-set-outcome-value", "qti-response-condition", "qti-lookup-outcome-value", "qti-exit-response", "qti-response-processing-fragment"]);
function closeBranch(open, end) {
  const isElse = open.name === "qti-response-else";
  const lead = [];
  if (!isElse)
    for (const c of open.children) {
      if (!BOOLEAN.has(c.name))
        break;
      lead.push(c);
    }
  const from = isElse ? 0 : Math.max(lead.length, 1);
  const rules = open.children.slice(from);
  let scores = false;
  if (open.children.slice(0, from).some((c) => c.exits))
    return { name: open.name, start: open.start, end, scores, exits: true };
  for (const c of rules) {
    if (c.exits)
      break;
    if (c.name === "qti-set-outcome-value" && c.sets === "SCORE") {
      scores = true;
      break;
    }
  }
  const inClass = lead.length >= 2 && lead.every((c) => c.pure) && rules.every((c) => RULES.has(c.name));
  return { name: open.name, start: open.start, end, scores, exits: open.children.some((c) => c.exits), ...inClass ? { wrap: [lead[0].start, lead.at(-1).end] } : {} };
}
var C0 = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/;
var NAME3 = /^[A-Za-z_:\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][A-Za-z0-9_:.\-\u00B7\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u037D\u037F-\u1FFF\u200C\u200D\u203F\u2040\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]*$/;
function apply4(xml) {
  if (C0.test(xml))
    return null;
  const all = tags2(xml);
  if (all === null)
    return null;
  const edits = [];
  const stack = [];
  let inRp = 0;
  for (const t of all) {
    if (!NAME3.test(t.name))
      return null;
    if (t.kind !== "end" && (inRp > 0 || t.name === "qti-response-processing") && (t.name.includes(":") || /(?:^|\s)xmlns(?::[^\s=]*)?\s*=/.test(t.attrs)))
      return null;
    if (t.name.includes(":") && t.name.slice(t.name.indexOf(":") + 1).startsWith("qti-"))
      return null;
    if (t.name === "qti-response-processing" && t.kind !== "empty")
      inRp += t.kind === "start" ? 1 : -1;
    if (t.kind === "start") {
      stack.push({ name: t.name, children: [], start: t.start, sets: attribute2(t.attrs, "identifier") });
      continue;
    }
    if (t.kind === "empty") {
      stack.at(-1)?.children.push({ name: t.name, start: t.start, end: t.end, sets: attribute2(t.attrs, "identifier"), exits: t.name === "qti-exit-response", pure: PURE.has(t.name) });
      continue;
    }
    const open = stack.pop();
    let child = { name: open.name, start: open.start, end: t.end, sets: open.sets, exits: open.name === "qti-exit-response" || open.children.some((c) => c.exits), pure: PURE.has(open.name) && open.children.every((c) => c.pure) };
    if (BRANCH.has(open.name) || open.name === "qti-response-else")
      child = closeBranch(open, t.end);
    else if (open.name === "qti-response-condition") {
      const branches = open.children;
      const safe = branches.some((b) => b.name === "qti-response-else") && branches.every((b) => b.scores === true);
      if (safe && inRp > 0) {
        for (const b of branches)
          if (b.wrap)
            edits.push([b.wrap[0], "<qti-and>"], [b.wrap[1], "</qti-and>"]);
      }
    }
    stack.at(-1)?.children.push(child);
  }
  if (edits.length === 0)
    return null;
  edits.sort((a, b) => a[0] - b[0]);
  let out = "", pos = 0;
  for (const [a, s] of edits) {
    out += xml.slice(pos, a) + s;
    pos = a;
  }
  return out + xml.slice(pos);
}
var rule6 = {
  id: "condition-and",
  clause: "QTI 3.0.1 IM 6.39.6 responseIf (one expression, then response rules); IM 6.9.3 and",
  apply: apply4,
  path: "content"
};

// ../rules/math-equal/xml.ts
var NAME4 = /[A-Za-z_:À-￿][-A-Za-z0-9_:.·À-￿]*/y;
var SPACE3 = /[ \t\r\n]*/y;
var decode3 = (raw) => {
  if (!raw.includes("&"))
    return raw;
  let bad = false;
  const out = raw.replace(/&(#x[0-9A-Fa-f]+|#[0-9]+|[A-Za-z][A-Za-z0-9]*);|&/g, (m, body) => {
    if (body === undefined) {
      bad = true;
      return m;
    }
    if (body[0] === "#") {
      const cp = body[1] === "x" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      if (!(cp >= 0 && cp <= 1114111)) {
        bad = true;
        return m;
      }
      return String.fromCodePoint(cp);
    }
    switch (body) {
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "amp":
        return "&";
      case "quot":
        return '"';
      case "apos":
        return "'";
      default:
        bad = true;
        return m;
    }
  });
  return bad ? undefined : out;
};
function parseXml2(xml) {
  let i = 0;
  const n = xml.length;
  let root;
  let cur;
  while (i < n) {
    const lt = xml.indexOf("<", i);
    const textEnd = lt === -1 ? n : lt;
    if (textEnd > i) {
      const raw = xml.slice(i, textEnd);
      if (cur) {
        const t = decode3(raw);
        if (t === undefined)
          return;
        cur.text += t;
      } else if (raw.trim() !== "")
        return;
    }
    if (lt === -1)
      break;
    i = lt;
    if (xml.startsWith("<!--", i)) {
      const e = xml.indexOf("-->", i + 4);
      if (e === -1)
        return;
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<![CDATA[", i)) {
      const e = xml.indexOf("]]>", i + 9);
      if (e === -1 || !cur)
        return;
      cur.text += xml.slice(i + 9, e);
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<?", i)) {
      const e = xml.indexOf("?>", i + 2);
      if (e === -1)
        return;
      i = e + 2;
      continue;
    }
    if (xml.startsWith("<!", i))
      return;
    if (xml[i + 1] === "/") {
      NAME4.lastIndex = i + 2;
      const m = NAME4.exec(xml);
      if (!m || !cur || m[0] !== cur.name)
        return;
      SPACE3.lastIndex = i + 2 + m[0].length;
      SPACE3.exec(xml);
      if (xml[SPACE3.lastIndex] !== ">")
        return;
      cur.closeStart = i;
      i = SPACE3.lastIndex + 1;
      cur.end = i;
      cur = cur.parent;
      continue;
    }
    NAME4.lastIndex = i + 1;
    const m = NAME4.exec(xml);
    if (!m)
      return;
    const name = m[0];
    let j = i + 1 + name.length;
    let attrsEnd = j;
    const attrs = [];
    let selfClosing = false;
    for (;; ) {
      SPACE3.lastIndex = j;
      SPACE3.exec(xml);
      const spaced = SPACE3.lastIndex > j;
      j = SPACE3.lastIndex;
      if (xml[j] === ">") {
        j += 1;
        break;
      }
      if (xml[j] === "/" && xml[j + 1] === ">") {
        j += 2;
        selfClosing = true;
        break;
      }
      if (!spaced)
        return;
      NAME4.lastIndex = j;
      const a = NAME4.exec(xml);
      if (!a)
        return;
      const aStart = j;
      j += a[0].length;
      SPACE3.lastIndex = j;
      SPACE3.exec(xml);
      j = SPACE3.lastIndex;
      if (xml[j] !== "=")
        return;
      SPACE3.lastIndex = j + 1;
      SPACE3.exec(xml);
      j = SPACE3.lastIndex;
      const q = xml[j];
      if (q !== '"' && q !== "'")
        return;
      const close = xml.indexOf(q, j + 1);
      if (close === -1)
        return;
      const rawValue = xml.slice(j + 1, close);
      if (rawValue.includes("<"))
        return;
      const value = decode3(rawValue);
      if (value === undefined)
        return;
      if (attrs.some((x) => x.name === a[0]))
        return;
      attrs.push({ name: a[0], value: value.replace(/[\t\r\n]/g, " "), start: aStart, valueStart: j + 1, valueEnd: close });
      j = close + 1;
      attrsEnd = j;
    }
    const colon = name.indexOf(":");
    const el = { name, local: colon === -1 ? name : name.slice(colon + 1), attrs, children: [], start: i, attrsEnd, end: -1, contentStart: j, closeStart: -1, text: "", parent: cur };
    if (cur)
      cur.children.push(el);
    else if (root)
      return;
    else
      root = el;
    if (!selfClosing)
      cur = el;
    else {
      el.end = j;
      el.closeStart = j;
    }
    i = j;
  }
  return cur === undefined ? root : undefined;
}
var attr2 = (el, name) => el.attrs.find((a) => a.name === name)?.value;
function* descendants2(el) {
  for (const c of el.children) {
    yield c;
    yield* descendants2(c);
  }
}

// ../rules/math-equal/rule.ts
var MATH_EQUAL = "math.equal";
var ALGEBRAIC_EQUIVALENCE = "com.alpha-1edtech.AlgebraicEquivalence";
var rule7 = {
  id: "math-equal",
  clause: "QTI 3.0.1 ASI §5.37 CustomOperator (class: 'simple sub-classes ... tool specific'): rename an unimplemented sub-class to the registered one of the same meaning",
  path: "content",
  apply(xml) {
    if (!xml.includes(MATH_EQUAL))
      return null;
    const root = parseXml2(xml);
    if (!root)
      return null;
    const edits = [];
    for (const el of descendants2(root)) {
      if (el.local !== "qti-custom-operator")
        continue;
      if (attr2(el, "class") !== MATH_EQUAL || attr2(el, "definition") !== undefined)
        continue;
      if (el.children.length !== 2)
        continue;
      const c = el.attrs.find((a) => a.name === "class");
      edits.push({ start: c.valueStart, end: c.valueEnd });
    }
    if (edits.length === 0)
      return null;
    const all = edits.map((e) => ({ ...e, text: ALGEBRAIC_EQUIVALENCE }));
    for (const decl of root.children.filter((c) => c.local === "qti-response-declaration")) {
      const id = attr2(decl, "identifier");
      const bt = decl.attrs.find((a) => a.name === "base-type");
      if (!id || !bt || bt.value !== "integer" && bt.value !== "float")
        continue;
      const readers = [...descendants2(root)].filter((e) => (e.local === "qti-variable" || e.local === "qti-correct") && attr2(e, "identifier") === id);
      if (readers.length === 0 || !readers.every((e) => e.parent?.local === "qti-custom-operator" && attr2(e.parent, "class") === MATH_EQUAL && e.parent.children.length === 2))
        continue;
      all.push({ start: bt.valueStart, end: bt.valueEnd, text: "string" });
      for (const v of [...descendants2(decl)].filter((e) => e.local === "qti-value")) {
        const vb = v.attrs.find((a) => a.name === "base-type");
        if (vb && vb.value !== "string")
          all.push({ start: vb.valueStart, end: vb.valueEnd, text: "string" });
      }
    }
    let out = xml;
    for (const e of all.sort((a, b) => b.start - a.start))
      out = out.slice(0, e.start) + e.text + out.slice(e.end);
    return out;
  }
};

// ../rules/body-close/rule.ts
var ROOT_CHILDREN = new Set([
  "qti-context-declaration",
  "qti-response-declaration",
  "qti-outcome-declaration",
  "qti-template-declaration",
  "qti-template-processing",
  "qti-assessment-stimulus-ref",
  "qti-companion-materials-info",
  "qti-stylesheet",
  "qti-item-body",
  "qti-catalog-info",
  "qti-response-processing",
  "qti-modal-feedback"
]);
var isInteraction = (e) => e.local.startsWith("qti-") && e.local.endsWith("-interaction");
var within2 = (e, a) => {
  for (let p = e;p; p = p.parent)
    if (p === a)
      return true;
  return false;
};
function apply5(xml) {
  const root = parseXml(xml);
  if (!root || root.local !== "qti-assessment-item")
    return null;
  const bodies = root.children.filter((c) => c.local === "qti-item-body");
  if (bodies.length !== 1)
    return null;
  const body = bodies[0];
  const run = [];
  for (const c of root.children.slice(root.children.indexOf(body) + 1)) {
    if (ROOT_CHILDREN.has(c.local))
      break;
    run.push(c);
  }
  const outside = [...descendants(root)].filter((e) => isInteraction(e) && !within2(e, body));
  if (outside.length === 0 || !outside.every((e) => run.some((r) => within2(e, r))))
    return null;
  if (xml.slice(body.start, body.end).endsWith("/>"))
    return null;
  const endTag = xml.lastIndexOf("</", body.end - 1);
  const last = run[run.length - 1];
  return xml.slice(0, endTag) + xml.slice(body.end, last.end) + xml.slice(endTag, body.end) + xml.slice(last.end);
}
var rule8 = {
  id: "body-close",
  clause: "QTI 3.0.1 ASI §5.66 ItemBody (XSD AssessmentItem sequence): interactions are content of qti-item-body, not children of qti-assessment-item",
  apply: apply5,
  path: "content"
};

// ../rules/rp-placement/rule.ts
var leadingSpace = (xml, at) => {
  let i = at;
  while (i > 0 && /[ \t\r\n]/.test(xml[i - 1]))
    i--;
  return i;
};
function apply6(xml) {
  const root = parseXml(xml);
  if (!root || root.local !== "qti-assessment-item")
    return null;
  const programs = [...descendants(root)].filter((e) => e.local === "qti-response-processing");
  if (programs.length !== 1 || programs[0].parent === root)
    return null;
  const rp = programs[0];
  const cutFrom = leadingSpace(xml, rp.start);
  const next = root.children.find((c) => c.local === "qti-modal-feedback" && c.start > rp.end);
  const target = next ? next.start : xml.lastIndexOf("</", root.end - 1);
  const lead = leadingSpace(xml, target);
  const moved = xml.slice(lead, target) + xml.slice(rp.start, rp.end);
  if (rp.end > lead)
    return null;
  return xml.slice(0, cutFrom) + xml.slice(rp.end, lead) + moved + xml.slice(lead);
}
var rule9 = {
  id: "rp-placement",
  clause: "QTI 3.0.1 ASI §5.113 ResponseProcessing: a child of qti-assessment-item after qti-item-body (XSD AssessmentItem sequence)",
  apply: apply6,
  path: "content"
};

// ../rules/dup-choice-within/rule.ts
var CHOICE = new Set(["qti-associable-hotspot", "qti-gap", "qti-gap-img", "qti-gap-text", "qti-hotspot-choice", "qti-hottext", "qti-inline-choice", "qti-simple-associable-choice", "qti-simple-choice"]);
var NUMBERED = /^(.*?)(\d+)$/;
function apply7(xml) {
  const root = parseXml(xml);
  if (!root || root.local !== "qti-assessment-item")
    return null;
  const all = [...descendants(root)];
  const borne = new Set(all.map((e) => attr(e, "identifier")).filter((x) => x !== undefined));
  const edits = [];
  for (const it of all.filter((e) => /-interaction$/.test(e.local))) {
    const byClass = new Map;
    for (const c of descendants(it))
      if (CHOICE.has(c.local))
        byClass.set(c.local, [...byClass.get(c.local) ?? [], c]);
    for (const choices of byClass.values()) {
      const ids = choices.map((c) => attr(c, "identifier") ?? "");
      const count = new Map;
      for (const id of ids)
        count.set(id, (count.get(id) ?? 0) + 1);
      if (![...count.values()].some((n) => n > 1))
        continue;
      const parsed = ids.map((id) => NUMBERED.exec(id));
      if (parsed.some((m) => !m))
        continue;
      const prefix = parsed[0][1];
      const once = ids.map((id, k) => [k, count.get(id) === 1 ? Number(parsed[k][2]) : undefined]).filter(([, n]) => n !== undefined);
      if (once.length < 2)
        continue;
      const [[k0, n0], [k1, n1]] = once;
      const step = (n1 - n0) / (k1 - k0);
      const expected = (k) => `${prefix}${n0 + step * (k - k0)}`;
      const seen = new Set;
      const renames = [];
      let fits = true;
      choices.forEach((c, k) => {
        const id = ids[k];
        if (seen.has(id))
          renames.push([c, id]);
        else if (id !== expected(k))
          fits = false;
        seen.add(id);
      });
      if (!fits)
        continue;
      for (const [c, old] of renames) {
        const k = choices.indexOf(c);
        const id = expected(k);
        if (n0 + step * (k - k0) < 0 || borne.has(id)) {
          renames.length = 0;
          break;
        }
        borne.add(id);
        const a = c.attrs.find((x) => x.name === "identifier");
        edits.push([a.valueStart, a.valueEnd, id]);
        for (const f of descendants(c)) {
          const fa = f.local === "qti-feedback-inline" ? f.attrs.find((x) => x.name === "identifier" && x.value === old) : undefined;
          if (fa)
            edits.push([fa.valueStart, fa.valueEnd, id]);
        }
      }
    }
  }
  if (edits.length === 0)
    return null;
  edits.sort((a, b) => a[0] - b[0]);
  let out = "", from = 0;
  for (const [a, b, s] of edits) {
    out += xml.slice(from, a) + s;
    from = b;
  }
  return out + xml.slice(from);
}
var rule10 = {
  id: "dup-choice-within",
  clause: 'QTI 3.0.1 ASI §5.7.1 / §5.55.1 / §5.67.1 / §5.131.1 choice identifier: "must not be used by any other choice"',
  apply: apply7,
  path: "content"
};

// ../rules/rp-declare/rule.ts
var MATCH_CORRECT = "https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml";
var RESPONSE_RULES = new Set(["qti-exit-response", "qti-lookup-outcome-value", "qti-response-condition", "qti-response-processing-fragment", "qti-set-outcome-value"]);
function generatedProgram(ids, p) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const match = (id) => `<${p}qti-match><${p}qti-variable identifier="${esc(id)}"/><${p}qti-correct identifier="${esc(id)}"/></${p}qti-match>`;
  const cond = ids.length === 1 ? match(ids[0]) : `<${p}qti-and>${ids.map(match).join("")}</${p}qti-and>`;
  const score = (v) => `<${p}qti-set-outcome-value identifier="SCORE"><${p}qti-base-value base-type="float">${v}</${p}qti-base-value></${p}qti-set-outcome-value>`;
  return `<${p}qti-response-processing><${p}qti-response-condition><${p}qti-response-if>${cond}${score("1")}</${p}qti-response-if>` + `<${p}qti-response-else>${score("0")}</${p}qti-response-else></${p}qti-response-condition></${p}qti-response-processing>`;
}
var leadingSpace2 = (xml, at) => {
  let i = at;
  while (i > 0 && /[ \t\r\n]/.test(xml[i - 1]))
    i--;
  return xml.slice(i, at);
};
function apply8(xml) {
  if (/<(?:[A-Za-z_][-\w.]*:)?qti-response-processing[\s/>]/.test(xml))
    return null;
  const root = parseXml(xml);
  if (!root || root.local !== "qti-assessment-item")
    return null;
  const p = root.name.includes(":") ? root.name.slice(0, root.name.indexOf(":") + 1) : "";
  const ids = root.children.filter((c) => c.local === "qti-response-declaration").flatMap((d) => {
    const id = attr(d, "identifier");
    return id ? [id] : [];
  });
  if (ids.length === 0)
    return null;
  const rules = root.children.flatMap((c, k) => RESPONSE_RULES.has(c.local) ? [k] : []);
  const body = root.children.findIndex((c) => c.local === "qti-item-body");
  const feedbackAt = root.children.findIndex((c) => c.local === "qti-modal-feedback");
  if (rules.length > 0 && body !== -1 && rules[0] > body && rules.every((k, n) => k === rules[0] + n) && (feedbackAt === -1 || feedbackAt > rules[rules.length - 1])) {
    const first = root.children[rules[0]];
    const last = root.children[rules[rules.length - 1]];
    return xml.slice(0, first.start) + `<${p}qti-response-processing>` + xml.slice(first.start, last.end) + `</${p}qti-response-processing>` + xml.slice(last.end);
  }
  const program = ids.length === 1 && ids[0] === "RESPONSE" ? `<${p}qti-response-processing template="${MATCH_CORRECT}"/>` : generatedProgram(ids, p);
  const next = root.children.find((c) => c.local === "qti-modal-feedback");
  const target = next ? next.start : xml.lastIndexOf("</", root.end - 1);
  const ws = leadingSpace2(xml, target);
  const at = target - ws.length;
  return xml.slice(0, at) + ws + program + xml.slice(at);
}
var rule11 = {
  id: "rp-declare",
  clause: "QTI 3.0.1 ASI §5.113 ResponseProcessing (AssessmentItem [0..1]; XSD sequence after qti-item-body), §2.5.1 match_correct template URL",
  apply: apply8,
  path: "content"
};

// ../rules/full-marks/rule.ts
var sv = (id, inner) => `<qti-set-outcome-value identifier="${id}">${inner}</qti-set-outcome-value>`;
var bv = (t, v) => `<qti-base-value base-type="${t}">${v}</qti-base-value>`;
var ifElse = (cond, then, otherwise) => `<qti-response-condition><qti-response-if>${cond}${then}</qti-response-if><qti-response-else>${otherwise}</qti-response-else></qti-response-condition>`;
var isNullR = `<qti-is-null><qti-variable identifier="RESPONSE"/></qti-is-null>`;
var matchR = `<qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match>`;
var feedback = ifElse(`<qti-equal tolerance-mode="exact"><qti-variable identifier="MAXSCORE"/><qti-variable identifier="SCORE"/></qti-equal>`, sv("FEEDBACK", bv("identifier", "correct")), sv("FEEDBACK", bv("identifier", "incorrect")));
var TEMPLATE_TEXT = {
  match_correct: ifElse(matchR, sv("SCORE", bv("float", "1")), sv("SCORE", bv("float", "0"))),
  CC2_match: ifElse(matchR, sv("SCORE", bv("float", "1")), sv("SCORE", bv("float", "0"))),
  map_response: ifElse(isNullR, sv("SCORE", bv("float", "0.0")), sv("SCORE", `<qti-map-response identifier="RESPONSE"/>`)),
  CC2_map_response: ifElse(isNullR, sv("SCORE", bv("float", "0.0")), sv("SCORE", `<qti-map-response identifier="RESPONSE"/>`)) + feedback,
  map_response_point: ifElse(isNullR, sv("SCORE", bv("float", "0")), sv("SCORE", `<qti-map-response-point identifier="RESPONSE"/>`)),
  CC2_match_basic: ifElse(matchR, sv("SCORE", `<qti-variable identifier="MAXSCORE"/>`) + sv("FEEDBACKBASIC", bv("identifier", "correct")), sv("FEEDBACKBASIC", bv("identifier", "incorrect")))
};
var TEMPLATES = new Map(Object.entries(TEMPLATE_TEXT).map(([k, v]) => [k, parseXml(`<qti-response-processing>${v}</qti-response-processing>`)]));
var declared = (el) => ({
  el,
  identifier: attr(el, "identifier") ?? "",
  cardinality: attr(el, "cardinality"),
  baseType: attr(el, "base-type")
});
var firstOf = (list) => {
  const m = new Map;
  for (const d of list)
    if (d.identifier !== "" && !m.has(d.identifier))
      m.set(d.identifier, d);
  return m;
};
var viewOf = (root) => {
  const responses = [];
  const outcomes = [];
  const programs = [];
  const customOperators = [];
  for (const el of [root, ...descendants(root)]) {
    switch (el.local) {
      case "qti-response-declaration":
        responses.push(declared(el));
        break;
      case "qti-outcome-declaration":
        outcomes.push(declared(el));
        break;
      case "qti-response-processing":
        programs.push(el);
        break;
      case "qti-custom-operator":
        customOperators.push(el);
        break;
    }
  }
  return { root, responses, outcomes, responseOf: firstOf(responses), outcomeOf: firstOf(outcomes), programs, customOperators };
};
var firstDeep = (el, local) => {
  for (const d of descendants(el))
    if (d.local === local)
      return d;
  return;
};
var allDeep = (el, local) => [...descendants(el)].filter((d) => d.local === local);
var pf = (v, fallback) => v === undefined ? fallback : parseFloat(v);
var firstMappingMaximum = (view) => {
  for (const r of view.responses) {
    const mapping = firstDeep(r.el, "qti-mapping");
    if (!mapping)
      continue;
    let max = 0;
    for (const e of allDeep(mapping, "qti-map-entry")) {
      const v = pf(attr(e, "mapped-value"), 0);
      if (v > 0)
        max += v;
    }
    const ub = attr(mapping, "upper-bound");
    return ub === undefined ? max : Math.min(max, parseFloat(ub));
  }
  return;
};
var areaMaximum = (r) => {
  const am = firstDeep(r.el, "qti-area-mapping");
  const positive = allDeep(am, "qti-area-map-entry").map((e) => Math.max(0, pf(attr(e, "mapped-value"), 0)));
  if (r.cardinality !== "multiple" && r.cardinality !== "ordered")
    return Math.max(0, ...positive);
  const sum = positive.reduce((t, v) => t + v, 0);
  const ub = attr(am, "upper-bound");
  return ub === undefined ? sum : Math.min(sum, parseFloat(ub));
};
var largestLiteralScore = (program) => {
  let max;
  for (const node of allDeep(program, "qti-set-outcome-value")) {
    if (attr(node, "identifier") !== "SCORE")
      continue;
    const [literal, extra] = node.children;
    if (!literal || extra || literal.local !== "qti-base-value")
      return;
    const bt = attr(literal, "base-type");
    if (bt !== "float" && bt !== "integer")
      return;
    const value = Number(literal.text.trim());
    if (!Number.isFinite(value))
      return;
    if (max === undefined || value > max)
      max = value;
  }
  return max !== undefined && max > 0 ? max : undefined;
};
var TOP = [-Infinity, Infinity];

class GiveUp extends Error {
}
var MAX_STATES = 20000;
var keyOf = (s) => `${+s.mapped}${s.verdict}${+s.scoreAssigned}${+s.through}|${[...s.answered].sort().join(",")}|${[...s.nullable].sort().join(",")}|${[...s.known].map(([k, v]) => `${+v}${k}`).join("\x01")}|${[...s.values].map(([k, [a, b]]) => `${k}:${a}:${b}`).join(",")}|${[...s.areas].map(([k, v]) => `${k}:${v.join("+")}`).join(",")}`;
var dedupe = (states) => {
  const m = new Map;
  for (const s of states)
    m.set(keyOf(s), s);
  if (m.size > MAX_STATES)
    throw new GiveUp("too many paths");
  return [...m.values()];
};
var textOf = (el) => `<${el.local}${el.attrs.map((a) => ` ${a.name}=${JSON.stringify(a.value)}`).join("")}>${el.text.trim()}${el.children.map(textOf).join("")}</>`;
var pure = (ctx, el) => [el, ...descendants(el)].every((d) => !d.local.startsWith("qti-random") && d.local !== "qti-custom-operator" && (d.local !== "qti-variable" || ctx.view.responseOf.has(attr(d, "identifier") ?? "")));
var decided = (el, known) => {
  const k = known.get(textOf(el));
  if (k !== undefined)
    return k;
  const vs = el.children.map((c) => decided(c, known));
  if (el.local === "qti-and")
    return vs.includes(false) ? false : vs.every((v) => v === true) ? true : undefined;
  if (el.local === "qti-or")
    return vs.includes(true) ? true : vs.every((v) => v === false) ? false : undefined;
  if (el.local === "qti-not" && vs.length === 1 && vs[0] !== undefined)
    return !vs[0];
  return;
};
var assume = (ctx, cond, states, value) => {
  if (!ctx.correlate || !pure(ctx, cond))
    return states;
  const key = textOf(cond);
  return states.flatMap((s) => {
    const d = decided(cond, s.known);
    if (d !== undefined)
      return d === value ? [s] : [];
    const known = new Map(s.known);
    known.set(key, value);
    return [{ ...s, known }];
  });
};
var isNumericSingle = (d) => d !== undefined && (d.cardinality === "single" || d.cardinality === undefined) && (d.baseType === "float" || d.baseType === "integer");
var effects = (ctx, expr, s, outcome) => {
  let mapped = s.mapped;
  let verdict = s.verdict;
  for (const el of [expr, ...descendants(expr)]) {
    if (el.local === "qti-and" || el.local === "qti-or")
      verdict = "unknown";
    if (el.local === "qti-map-response") {
      const r = ctx.view.responseOf.get(attr(el, "identifier") ?? "");
      if (r && firstDeep(r.el, "qti-mapping"))
        mapped = true;
    }
  }
  if ((expr.local === "qti-and" || expr.local === "qti-or") && outcome !== undefined)
    verdict = outcome ? "true" : "false";
  return mapped === s.mapped && verdict === s.verdict ? s : { ...s, mapped, verdict };
};
var add = (a, b) => [a[0] + b[0], a[1] + b[1]];
var fix = (x) => Number.isNaN(x) ? NaN : x;
var mul = (a, b) => {
  const ps = [a[0] * b[0], a[0] * b[1], a[1] * b[0], a[1] * b[1]].map((x) => Number.isNaN(x) ? 0 : x);
  return [Math.min(...ps), Math.max(...ps)].map(fix);
};
var isContainer = (r) => r.cardinality === "multiple" || r.cardinality === "ordered";
var entriesOf = (m, local) => allDeep(m, local === "qti-mapping" ? "qti-map-entry" : "qti-area-map-entry").map((e) => pf(attr(e, "mapped-value"), 0));
var writtenBounds = (m, maximum) => {
  const lb = attr(m, "lower-bound"), ub = attr(m, "upper-bound");
  const lbv = lb === undefined ? NaN : parseFloat(lb), ubv = ub === undefined ? NaN : parseFloat(ub);
  return { lb: lbv >= 0 ? undefined : 0, ub: ubv <= maximum ? undefined : maximum };
};
var mappingInterval = (r, local, bound) => {
  const m = firstDeep(r.el, local);
  if (!m)
    return [0, 0];
  const d = pf(attr(m, "default-value"), 0);
  const es = entriesOf(m, local);
  let lo, hi;
  if (!isContainer(r)) {
    lo = Math.min(d, ...es);
    hi = Math.max(d, ...es);
  } else {
    lo = (d < 0 ? -Infinity : 0) + es.filter((v) => v < 0).reduce((t, v) => t + v, 0);
    hi = (d > 0 ? Infinity : 0) + es.filter((v) => v > 0).reduce((t, v) => t + v, 0);
  }
  let lb = attr(m, "lower-bound") === undefined ? undefined : parseFloat(attr(m, "lower-bound"));
  let ub = attr(m, "upper-bound") === undefined ? undefined : parseFloat(attr(m, "upper-bound"));
  if (bound !== undefined && isContainer(r)) {
    const w = writtenBounds(m, bound);
    if (w.lb !== undefined)
      lb = w.lb;
    if (w.ub !== undefined)
      ub = w.ub;
  }
  if (lb !== undefined && !Number.isNaN(lb))
    lo = Math.max(lo, lb);
  if (ub !== undefined && !Number.isNaN(ub))
    hi = Math.min(hi, ub);
  return [lo, hi];
};
var ival = (ctx, el, s) => {
  const kids = el.children;
  switch (el.local) {
    case "qti-base-value":
    case "qti-value": {
      const bt = attr(el, "base-type");
      if (bt !== "float" && bt !== "integer")
        return TOP;
      const v = Number(el.text.trim());
      return Number.isFinite(v) ? [v, v] : TOP;
    }
    case "qti-variable": {
      const id = attr(el, "identifier") ?? "";
      if (ctx.view.responseOf.has(id))
        return TOP;
      return s.values.get(id) ?? TOP;
    }
    case "qti-sum":
      return kids.reduce((t, k) => add(t, ival(ctx, k, s)), [0, 0]);
    case "qti-subtract": {
      if (kids.length !== 2)
        return TOP;
      const [a, b] = [ival(ctx, kids[0], s), ival(ctx, kids[1], s)];
      return [a[0] - b[1], a[1] - b[0]];
    }
    case "qti-product":
      return kids.reduce((t, k) => mul(t, ival(ctx, k, s)), [1, 1]);
    case "qti-min":
    case "qti-max": {
      if (kids.length === 0)
        return TOP;
      const is = kids.map((k) => ival(ctx, k, s));
      const f = el.local === "qti-min" ? Math.min : Math.max;
      return [f(...is.map((i) => i[0])), f(...is.map((i) => i[1]))];
    }
    case "qti-round":
    case "qti-truncate":
    case "qti-integer-to-float": {
      if (kids.length !== 1)
        return TOP;
      const [a, b] = ival(ctx, kids[0], s);
      return [Math.floor(a), Math.ceil(b)];
    }
    case "qti-map-response":
    case "qti-map-response-point": {
      const r = ctx.view.responseOf.get(attr(el, "identifier") ?? "");
      return r ? mappingInterval(r, el.local === "qti-map-response" ? "qti-mapping" : "qti-area-mapping", ctx.bound) : [0, 0];
    }
    default:
      return TOP;
  }
};
var areasRead = (ctx, expr, s) => {
  const out = new Set;
  for (const el of [expr, ...descendants(expr)]) {
    if (el.local === "qti-map-response-point") {
      const id = attr(el, "identifier") ?? "";
      const r = ctx.view.responseOf.get(id);
      if (r && firstDeep(r.el, "qti-area-mapping"))
        out.add(id);
    }
    if (el.local === "qti-variable")
      for (const a of s.areas.get(attr(el, "identifier") ?? "") ?? [])
        out.add(a);
  }
  return [...out].sort();
};
var ARITHMETIC = new Set(["qti-sum", "qti-subtract", "qti-product", "qti-min", "qti-max", "qti-round", "qti-truncate", "qti-integer-to-float"]);
var mayBeNull = (ctx, el, s) => {
  const id = attr(el, "identifier") ?? "";
  if (el.local === "qti-map-response")
    return ctx.view.responseOf.has(id) && !s.answered.has(id);
  if (el.local === "qti-variable")
    return ctx.view.responseOf.has(id) ? !s.answered.has(id) : s.nullable.has(id);
  if (ARITHMETIC.has(el.local))
    return el.children.some((c) => mayBeNull(ctx, c, s));
  return false;
};
var COMPARISONS = new Set(["qti-match", "qti-equal", "qti-equal-rounded", "qti-gt", "qti-gte", "qti-lt", "qti-lte", "qti-member", "qti-contains", "qti-string-match", "qti-substring", "qti-pattern-match", "qti-inside"]);
var responseVars = (ctx, el) => el.children.filter((c) => c.local === "qti-variable" && ctx.view.responseOf.has(attr(c, "identifier") ?? "")).map((c) => attr(c, "identifier"));
var answeredBy = (ctx, c, value) => {
  if (value) {
    if (COMPARISONS.has(c.local))
      return responseVars(ctx, c);
    if (c.local === "qti-and")
      return c.children.flatMap((k) => answeredBy(ctx, k, true));
    if (c.local === "qti-not" && c.children.length === 1)
      return answeredBy(ctx, c.children[0], false);
    return [];
  }
  if (c.local === "qti-is-null")
    return responseVars(ctx, c);
  if (c.local === "qti-or")
    return c.children.flatMap((k) => answeredBy(ctx, k, false));
  if (c.local === "qti-not" && c.children.length === 1)
    return answeredBy(ctx, c.children[0], true);
  return [];
};
var learn = (ctx, c, s, value) => {
  if (ctx.bound === undefined)
    return s;
  const add = answeredBy(ctx, c, value).filter((r) => !s.answered.has(r));
  return add.length ? { ...s, answered: new Set([...s.answered, ...add]) } : s;
};
var setValue = (ctx, s, id, value, areas, valueEl) => {
  const values = new Map(s.values);
  if (isNumericSingle(ctx.view.outcomeOf.get(id)))
    values.set(id, value);
  const am = new Map(s.areas);
  if (areas.length)
    am.set(id, areas);
  else
    am.delete(id);
  let nullable = s.nullable;
  if (ctx.bound !== undefined && valueEl !== undefined) {
    const n = mayBeNull(ctx, valueEl, s);
    if (n !== s.nullable.has(id)) {
      const next = new Set(s.nullable);
      if (n)
        next.add(id);
      else
        next.delete(id);
      nullable = next;
    }
  }
  return { ...s, values, areas: am, nullable, scoreAssigned: s.scoreAssigned || id === "SCORE" };
};
var runRules = (ctx, rules, start) => {
  let open = start;
  const exited = [];
  for (const rule of rules) {
    const next = runRule(ctx, rule, open);
    exited.push(...next.exited);
    open = dedupe(next.open);
    if (open.length === 0)
      break;
  }
  return { open, exited: dedupe(exited) };
};
var runRule = (ctx, rule, states) => {
  switch (rule.local) {
    case "qti-set-outcome-value": {
      const id = attr(rule, "identifier") ?? "";
      const [value] = rule.children;
      if (!value)
        throw new GiveUp("set-outcome-value without an expression");
      return {
        open: states.map((s0) => {
          const s = effects(ctx, value, s0);
          return setValue(ctx, s, id, ival(ctx, value, s0), areasRead(ctx, value, s0), value);
        }),
        exited: []
      };
    }
    case "qti-lookup-outcome-value": {
      const id = attr(rule, "identifier") ?? "";
      const [value] = rule.children;
      const d = ctx.view.outcomeOf.get(id);
      const table = d && d.el.children.find((c) => c.local === "qti-match-table" || c.local === "qti-interpolation-table");
      if (!value || !table)
        throw new GiveUp("lookup-outcome-value without a table");
      const targets = [attr(table, "default-value"), ...table.children.map((c) => attr(c, "target-value"))];
      const nums = targets.map((t) => t === undefined ? NaN : Number(t)).filter((n) => !Number.isNaN(n));
      const iv = nums.length === targets.length ? [Math.min(...nums), Math.max(...nums)] : TOP;
      return {
        open: states.map((s0) => {
          const s = effects(ctx, value, s0);
          const values = new Map(s.values);
          if (isNumericSingle(d))
            values.set(id, iv);
          const am = new Map(s.areas);
          am.delete(id);
          return { ...s, values, areas: am, scoreAssigned: s.scoreAssigned || id === "SCORE" };
        }),
        exited: []
      };
    }
    case "qti-exit-response":
      return { open: [], exited: states };
    case "qti-response-processing-fragment":
      return runRules(ctx, rule.children, states);
    case "qti-response-condition": {
      const branches = rule.children;
      const open = [];
      const exited = [];
      let reached = states;
      let hasElse = false;
      for (const b of branches) {
        if (b.local === "qti-response-else") {
          hasElse = true;
          const r = runRules(ctx, b.children, reached);
          open.push(...r.open);
          exited.push(...r.exited);
          break;
        }
        if (b.local !== "qti-response-if" && b.local !== "qti-response-else-if")
          continue;
        const [cond, ...body] = b.children;
        if (!cond)
          throw new GiveUp("branch without a condition");
        const taken = dedupe(assume(ctx, cond, reached, true).map((s) => {
          const t = learn(ctx, cond, effects(ctx, cond, s, true), true);
          return ctx.marked.has(b) && !t.through ? { ...t, through: true } : t;
        }));
        const r = runRules(ctx, body, taken);
        open.push(...r.open);
        exited.push(...r.exited);
        reached = dedupe(assume(ctx, cond, reached, false).map((s) => learn(ctx, cond, effects(ctx, cond, s, false), false)));
      }
      if (!hasElse)
        open.push(...reached);
      return { open: dedupe(open), exited: dedupe(exited) };
    }
    default:
      if (rule.local.startsWith("qti-"))
        return { open: states.map((s) => effects(ctx, rule, s)), exited: [] };
      throw new GiveUp(`unknown rule ${rule.local}`);
  }
};
var scoreDeclaration = (view) => view.outcomeOf.get("SCORE");
var declaredMaximum = (score) => {
  const nm = attr(score.el, "normal-maximum");
  if (nm === undefined || nm.trim() === "")
    return;
  const v = Number(nm.trim());
  return Number.isFinite(v) && v > 0 ? v : undefined;
};
var GRADER_CLASSES = new Set(["com.alpha-1edtech.ExternalApiScore", "com.alpha-1edtech.FRQGraderScore", "com.alpha-1edtech.AsyncScore"]);
var graderScale = (op) => {
  const cls = attr(op, "class");
  if (cls === "com.alpha-1edtech.FRQGraderScore")
    return 100;
  if (cls === "com.alpha-1edtech.ExternalApiScore")
    return 1;
  return;
};
var initial = (d) => {
  const dv = firstDeep(d.el, "qti-default-value");
  const v = dv && firstDeep(dv, "qti-value");
  if (!v)
    return [0, 0];
  const n = Number(v.text.trim());
  return Number.isFinite(n) ? [n, n] : TOP;
};
var prepare = (xml) => {
  const root = parseXml(xml);
  if (!root || root.local !== "qti-assessment-item")
    return { kind: "outside", why: "not a readable item" };
  const view = viewOf(root);
  const score = scoreDeclaration(view);
  if (!score)
    return { kind: "outside", why: "no SCORE declaration" };
  if (!isNumericSingle(score))
    return { kind: "outside", why: "SCORE is not a single number" };
  const declared = declaredMaximum(score);
  if (view.outcomes.filter((o) => o.identifier === "SCORE").length > 1)
    return { kind: "conflict", why: "SCORE declared twice" };
  if (view.programs.length > 1)
    return { kind: "conflict", why: "two response processings (the old service refuses)" };
  const graders = view.customOperators.filter((c) => GRADER_CLASSES.has(attr(c, "class") ?? ""));
  if (graders.length > 0) {
    if (declared !== undefined)
      return { kind: "outside", why: "SCORE has a maximum" };
    const scales = new Set(graders.map(graderScale));
    const scale = scales.size === 1 ? [...scales][0] : undefined;
    if (scale === undefined)
      return { kind: "outside", why: "an outside grader whose scale is not established" };
    if (view.responses.some((r) => firstDeep(r.el, "qti-mapping") || firstDeep(r.el, "qti-area-mapping")))
      return { kind: "conflict", why: "an outside grader beside a mapping" };
    return { kind: "declare", maximum: scale, detail: `grader-scale-${scale}` };
  }
  if (view.customOperators.some((c) => attr(c, "class") !== "com.alpha-1edtech.AlgebraicEquivalence"))
    return { kind: "outside", why: "an operator the old service does not run decides" };
  const declaredProgram = view.programs[0];
  if (!declaredProgram) {
    const program = view.responses.some((r) => r.identifier !== "") ? TEMPLATES.get("match_correct") : parseXml(`<qti-response-processing>${sv("SCORE", bv("float", "0"))}</qti-response-processing>`);
    return { root, view, score, program, inline: false, declared };
  }
  if (declaredProgram.children.length > 0 || attr(declaredProgram, "template") === undefined)
    return { root, view, score, program: declaredProgram, inline: true, declared };
  const name = attr(declaredProgram, "template").trim().replace(/^.*\//, "").replace(/\.xml$/, "");
  const t = TEMPLATES.get(name);
  if (!t)
    return { kind: "outside", why: `template ${name} the old service does not publish` };
  return { root, view, score, program: t, inline: false, declared };
};
var runsOf = (p, marked, correlate = false, bound) => {
  const values = new Map;
  for (const o of p.view.outcomeOf.values())
    if (isNumericSingle(o))
      values.set(o.identifier, initial(o));
  try {
    const r = runRules({ view: p.view, marked, correlate, bound }, p.program.children, [
      { mapped: false, verdict: "none", scoreAssigned: false, through: false, known: new Map, answered: new Set, nullable: new Set, values, areas: new Map }
    ]);
    return [...r.open, ...r.exited];
  } catch (e) {
    if (e instanceof GiveUp)
      return { kind: "conflict", why: `unanalyzable: ${e.message}` };
    throw e;
  }
};
var judge = (p, finals) => {
  const literal = largestLiteralScore(p.program);
  const mappingMax = firstMappingMaximum(p.view);
  const ceilings = new Set;
  const notes = new Set;
  for (const s of finals) {
    const sc = s.values.get("SCORE") ?? TOP;
    if (!s.scoreAssigned && s.verdict !== "none") {
      if (s.verdict === "false" && !(sc[1] > 0))
        continue;
      return { kind: "conflict", why: `a path assigns no SCORE and is judged by its last and/or (${s.verdict})` };
    }
    if (!(sc[1] > 0))
      continue;
    const max = s.values.get("MAXSCORE");
    let ceiling;
    if (max !== undefined && max[0] > 0 && max[0] === max[1]) {
      ceiling = max[0];
      notes.add("maxscore");
    } else if (max !== undefined && max[1] > 0)
      return { kind: "conflict", why: "MAXSCORE is computed" };
    else {
      let m = s.mapped ? mappingMax ?? 0 : 0;
      for (const a of s.areas.get("SCORE") ?? [])
        m += areaMaximum(p.view.responseOf.get(a));
      if (m > 0) {
        ceiling = m;
        notes.add(s.mapped ? "mapping" : "area");
      } else if (literal !== undefined) {
        ceiling = literal;
        notes.add("literal");
      }
    }
    if (ceiling === undefined) {
      if (sc[1] > 1)
        return { kind: "conflict", why: `a path reads correct iff SCORE === 1 but SCORE can reach ${sc[1]}` };
      ceiling = 1;
      notes.add("exact-1");
    }
    ceilings.add(ceiling);
  }
  if (ceilings.size > 1)
    return { kind: "conflict", why: `paths give different full marks: ${[...ceilings].sort((a, b) => a - b).join(", ")}` };
  const maximum = ceilings.size === 1 ? [...ceilings][0] : literal ?? (mappingMax !== undefined && mappingMax > 0 ? mappingMax : 1);
  if (ceilings.size === 0)
    notes.add("no-scoring-path");
  const mastery = attr(p.score.el, "mastery-value");
  if (mastery !== undefined && Number(mastery.trim()) > maximum)
    return { kind: "conflict", why: `mastery-value ${mastery} is above full marks ${maximum}` };
  if (p.declared !== undefined && !(ceilings.size === 1 && [...notes].every((n) => n === "maxscore") && maximum !== p.declared))
    return { kind: "outside", why: "SCORE has a maximum" };
  return { kind: "declare", maximum, detail: [...notes].sort().join("+") };
};
var feedbackOnlyResponses = (root, program) => {
  const setsScore = (el) => [...descendants(el)].some((d) => (d.local === "qti-set-outcome-value" || d.local === "qti-lookup-outcome-value") && (attr(d, "identifier") ?? "").trim() === "SCORE");
  if (!setsScore(program))
    return new Set;
  const verdicts = new Map;
  for (const e of descendants(program)) {
    if (e.local !== "qti-map-response" && e.local !== "qti-map-response-point")
      continue;
    const id = attr(e, "identifier") ?? "";
    let inCondition = false, scoreNear = false;
    for (let c = e, up = e.parent;up && c !== program; c = up, up = up.parent) {
      if ((up.local === "qti-response-if" || up.local === "qti-response-else-if") && up.children[0] === c)
        inCondition = true;
      if (up.local === "qti-response-condition" && setsScore(up))
        scoreNear = true;
      if (up.local === "qti-set-outcome-value" || up.local === "qti-lookup-outcome-value")
        scoreNear = true;
    }
    verdicts.set(id, (verdicts.get(id) ?? true) && inCondition && !scoreNear);
  }
  return new Set([...verdicts].filter(([, v]) => v).map(([k]) => k));
};
function feedbackOnlyMappings(xml) {
  const p = prepare(xml);
  if (!("program" in p))
    return [];
  return [...feedbackOnlyResponses(p.root, p.program)].filter((id) => {
    const r = p.view.responseOf.get(id);
    return r !== undefined && (firstDeep(r.el, "qti-mapping") !== undefined || firstDeep(r.el, "qti-area-mapping") !== undefined);
  }).sort();
}
var partsOf = (root) => [...new Set([root, ...descendants(root)].filter((e) => e.local.endsWith("-interaction") && attr(e, "response-identifier") !== undefined && e.local !== "qti-end-attempt-interaction" && e.local !== "qti-media-interaction").map((e) => attr(e, "response-identifier").trim()))];
var lawConflict = (p, maximum) => {
  const all = [p.root, ...descendants(p.root)];
  if (all.some((e) => e.local === "qti-extended-text-interaction"))
    return;
  const parts = partsOf(p.root);
  const feedbackOnly = feedbackOnlyResponses(p.root, p.program);
  const mappings = p.view.responses.filter((r) => !feedbackOnly.has(r.identifier)).flatMap((r) => ["qti-mapping", "qti-area-mapping"].flatMap((local) => {
    const m = firstDeep(r.el, local);
    return m ? [{ r, m, local }] : [];
  }));
  const constants = [];
  let computed = false;
  for (const e of [...descendants(p.program)]) {
    const target = (attr(e, "identifier") ?? "").trim();
    if (e.local === "qti-map-response" || e.local === "qti-map-response-point")
      computed = true;
    else if (e.local === "qti-lookup-outcome-value" && target === "SCORE")
      computed = true;
    else if (e.local === "qti-set-outcome-value" && target === "SCORE") {
      const [only, ...rest] = e.children;
      const written = only?.local === "qti-base-value" ? Number(only.text) : NaN;
      if (rest.length === 0 && Number.isFinite(written))
        constants.push(written);
      else
        computed = true;
    }
  }
  const positive = [...new Set(constants.filter((c) => c > 0))];
  if (parts.length === 1 && mappings.length === 0 && !computed && positive.length <= 1 && constants.every((c) => c >= 0)) {
    if (positive[0] === undefined)
      return "law: the program awards no value above 0";
    if (positive[0] !== maximum)
      return `law: the all-or-nothing award ${positive[0]} is not the old full marks ${maximum}`;
    return;
  }
  for (const { r, m, local } of mappings) {
    if (isContainer(r))
      continue;
    const vs = [pf(attr(m, "default-value"), 0), ...entriesOf(m, local)];
    if (vs.some((v) => !(v >= 0 && v <= maximum)))
      return `law: a single response's mapping holds a value outside [0, ${maximum}]`;
  }
  const scoreRead = [...descendants(p.program)].some((v) => v.local === "qti-variable" && (attr(v, "identifier") ?? "").trim() === "SCORE");
  for (const { r, local } of mappings) {
    if (!isContainer(r))
      continue;
    const before = mappingInterval(r, local, undefined), after = mappingInterval(r, local, maximum);
    if (before[0] === after[0] && before[1] === after[1])
      continue;
    const reads = [...descendants(p.program)].filter((e) => e.local === (local === "qti-mapping" ? "qti-map-response" : "qti-map-response-point") && (attr(e, "identifier") ?? "") === r.identifier);
    for (const e of reads) {
      const up = e.parent;
      if (!(up && up.local === "qti-set-outcome-value" && (attr(up, "identifier") ?? "").trim() === "SCORE" && up.children.length === 1) || scoreRead)
        return `bounds: ${r.identifier}'s mapping, narrowed to [0, ${maximum}], is read where narrowing could change a verdict`;
    }
  }
  return;
};
var judged = (p) => {
  const finals = runsOf(p, new Set);
  const first = Array.isArray(finals) ? judge(p, finals) : finals;
  if (first.kind !== "conflict" || !first.why.startsWith("a path assigns no SCORE"))
    return { analysis: first, correlate: false };
  const correlated = runsOf(p, new Set, true);
  return Array.isArray(correlated) ? { analysis: judge(p, correlated), correlate: true } : { analysis: first, correlate: false };
};
function oldFullMarks(xml) {
  const p = prepare(xml);
  if (!("program" in p))
    return p.kind === "declare" ? p.maximum : undefined;
  const a = judged({ ...p, declared: undefined }).analysis;
  return a.kind === "declare" ? a.maximum : undefined;
}
var boundsOnly = (p, correlate) => {
  const keep = { kind: "outside", why: "SCORE has a maximum" };
  const N = p.declared;
  const feedbackOnly = feedbackOnlyResponses(p.root, p.program);
  const scoring = p.view.responses.filter((r) => isContainer(r) && !feedbackOnly.has(r.identifier));
  const needs = scoring.flatMap((r) => ["qti-mapping", "qti-area-mapping"].flatMap((local) => {
    const m = firstDeep(r.el, local);
    if (!m)
      return [];
    const w = writtenBounds(m, N);
    return w.lb === undefined && w.ub === undefined ? [] : [{ r, local }];
  }));
  if (needs.length === 0)
    return keep;
  if (lawConflict(p, N) !== undefined)
    return keep;
  const narrows = needs.some(({ r, local }) => {
    const a = mappingInterval(r, local, undefined), b = mappingInterval(r, local, N);
    return a[0] !== b[0] || a[1] !== b[1];
  });
  let C = N;
  let detail = "bounds-only";
  if (narrows) {
    const old = judged({ ...p, declared: undefined }).analysis;
    if (old.kind !== "declare")
      return keep;
    if (old.maximum > N) {
      if (lawConflict(p, old.maximum) !== undefined)
        return keep;
      C = old.maximum;
      detail = "mapping-over-declared";
    }
  }
  const finals = runsOf(p, new Set, correlate, C);
  if (!Array.isArray(finals))
    return keep;
  for (const s of finals) {
    if (!s.scoreAssigned && s.verdict !== "none")
      continue;
    const sc = s.values.get("SCORE") ?? TOP;
    if (!(sc[0] >= 0 && sc[1] <= C))
      return keep;
  }
  return { kind: "declare", maximum: C, detail };
};
function analyze(xml, undeclared = false) {
  const prepared = prepare(xml);
  if (!("program" in prepared))
    return prepared;
  const p = undeclared ? { ...prepared, declared: undefined } : prepared;
  const { analysis, correlate } = judged(p);
  if (p.declared !== undefined && analysis.kind !== "declare")
    return boundsOnly(p, correlate);
  if (analysis.kind !== "declare")
    return analysis;
  const C = analysis.maximum;
  const law = lawConflict(p, C);
  if (law !== undefined)
    return { kind: "conflict", why: law };
  const finals = runsOf(p, new Set, correlate, C);
  if (!Array.isArray(finals))
    return finals;
  let nullScore = false;
  for (const s of finals) {
    if (!s.scoreAssigned && s.verdict !== "none")
      continue;
    const sc = s.values.get("SCORE") ?? TOP;
    if (!(sc[0] >= 0 && sc[1] <= C))
      return { kind: "conflict", why: `score-bound: a path ends with SCORE in [${sc[0]}, ${sc[1]}], outside [0, ${C}]` };
    if (s.nullable.has("SCORE"))
      nullScore = true;
  }
  const feedbackOnly = feedbackOnlyResponses(p.root, p.program);
  const detail = `${analysis.detail}${nullScore ? "+null-score" : ""}${feedbackOnly.size ? "+feedback-only-mapping" : ""}`;
  return { ...analysis, detail };
}
function verdictRewrite(xml) {
  const p = prepare(xml);
  if (!("program" in p) || !p.inline)
    return;
  const program = p.program;
  const live = (el) => {
    for (let c = el, up = el.parent;up && c !== program; c = up, up = up.parent)
      if (up.local === "qti-response-condition" && !["qti-response-if", "qti-response-else-if", "qti-response-else"].includes(c.local))
        return false;
    return true;
  };
  if ([...descendants(program)].some((el) => (el.local === "qti-set-outcome-value" || el.local === "qti-lookup-outcome-value") && attr(el, "identifier") === "SCORE" && live(el)))
    return;
  const branches = [...descendants(program)].filter((el) => (el.local === "qti-response-if" || el.local === "qti-response-else-if") && (el.children[0]?.local === "qti-and" || el.children[0]?.local === "qti-or"));
  if (branches.length === 0)
    return;
  const finals = runsOf(p, new Set(branches), true);
  if (!Array.isArray(finals))
    return;
  if (!finals.every((s) => s.verdict === "true" === s.through && s.verdict !== "unknown"))
    return;
  if (finals.some((s) => s.through && (s.values.get("SCORE") ?? TOP)[1] > 0))
    return;
  const prefix = program.name.includes(":") ? program.name.slice(0, program.name.indexOf(":") + 1) : "";
  const base = p.score.baseType === "integer" ? "integer" : "float";
  const set = `<${prefix}qti-set-outcome-value identifier="SCORE"><${prefix}qti-base-value base-type="${base}">1</${prefix}qti-base-value></${prefix}qti-set-outcome-value>`;
  let out = xml;
  for (const b of [...branches].sort((x, y) => y.start - x.start)) {
    const at = b.children[0].end;
    out = out.slice(0, at) + set + out.slice(at);
  }
  const after = analyze(out, true);
  if (after.kind !== "declare" || after.maximum !== 1)
    return;
  return { xml: out, branches: branches.length };
}
var spell = (n) => String(n);
var declare = (xml, maximum) => {
  const root = parseXml(xml);
  const view = viewOf(root);
  const score = view.outcomeOf.get("SCORE").el;
  const program = view.programs[0];
  const feedbackOnly = program ? feedbackOnlyResponses(root, program) : new Set;
  const value = spell(maximum);
  const edits = [];
  const existing = score.attrs.find((x) => x.name === "normal-maximum");
  if (!(existing && Number(existing.value.trim()) === maximum))
    edits.push(existing ? { at: existing.valueStart, end: existing.valueEnd, text: value } : { at: score.attrsEnd, end: score.attrsEnd, text: ` normal-maximum="${value}"` });
  for (const r of view.responses) {
    if (!isContainer(r) || feedbackOnly.has(r.identifier))
      continue;
    for (const local of ["qti-mapping", "qti-area-mapping"]) {
      const m = firstDeep(r.el, local);
      if (!m)
        continue;
      const w = writtenBounds(m, maximum);
      let insert = "";
      for (const [name, v] of [["lower-bound", w.lb], ["upper-bound", w.ub]]) {
        if (v === undefined)
          continue;
        const a = m.attrs.find((x) => x.name === name);
        if (a)
          edits.push({ at: a.valueStart, end: a.valueEnd, text: spell(v) });
        else
          insert += ` ${name}="${spell(v)}"`;
      }
      if (insert)
        edits.push({ at: m.attrsEnd, end: m.attrsEnd, text: insert });
    }
  }
  let out = xml;
  for (const e of edits.sort((a, b) => b.at - a.at))
    out = out.slice(0, e.at) + e.text + out.slice(e.end);
  return out;
};
var declareScore = (xml) => {
  const root = parseXml(xml);
  if (!root || root.local !== "qti-assessment-item")
    return;
  const view = viewOf(root);
  if (view.outcomeOf.has("SCORE") || view.programs.length !== 1)
    return;
  const program = view.programs[0];
  if ([...descendants(program)].some((el) => attr(el, "identifier") === "SCORE"))
    return;
  const byLocal = (local) => root.children.filter((c) => c.local === local);
  const last = byLocal("qti-outcome-declaration").at(-1) ?? byLocal("qti-response-declaration").at(-1) ?? byLocal("qti-context-declaration").at(-1);
  const prefix = root.name.includes(":") ? root.name.slice(0, root.name.indexOf(":") + 1) : "";
  const at = last ? last.end : xml.indexOf(">", root.attrsEnd) + 1;
  return `${xml.slice(0, at)}<${prefix}qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>${xml.slice(at)}`;
};
function apply9(xml) {
  const p0 = prepare(xml);
  if ("program" in p0 && p0.declared !== undefined) {
    const free = judged({ ...p0, declared: undefined }).analysis;
    if (free.kind === "conflict" && free.why.startsWith("a path assigns no SCORE")) {
      const v = verdictRewrite(xml);
      if (v)
        return declare(v.xml, 1);
    }
  }
  const a = analyze(xml);
  if (a.kind === "declare")
    return declare(xml, a.maximum);
  if (a.kind === "conflict" && a.why.startsWith("a path assigns no SCORE")) {
    const v = verdictRewrite(xml);
    if (v)
      return declare(v.xml, 1);
  }
  if (a.kind === "outside" && a.why === "no SCORE declaration") {
    const declared = declareScore(xml);
    const v = declared === undefined ? undefined : verdictRewrite(declared);
    if (v)
      return declare(v.xml, 1);
  }
  return null;
}
var rule12 = {
  id: "full-marks",
  clause: "QTI 3.0.1 ASI Information Model, OutcomeDeclaration.normalMaximum (Float [0..1], 'must be a positive value'); XSD qti-outcome-declaration/@normal-maximum; qti-pie spec-readings 16",
  apply: apply9
};

// ../rules/score-from-verdict/rule.ts
var SCORE_DECL = `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>`;
function apply10(xml) {
  const root = parseXml(xml);
  if (!root)
    return null;
  if (root.children.some((c) => c.local === "qti-outcome-declaration" && attr(c, "identifier") === "SCORE")) {
    const v = verdictRewrite(xml);
    return v ? v.xml : null;
  }
  const at = xml.indexOf(">", root.attrsEnd) + 1;
  const v = verdictRewrite(xml.slice(0, at) + SCORE_DECL + xml.slice(at));
  return v ? v.xml.slice(0, at) + v.xml.slice(at + SCORE_DECL.length) : null;
}
var rule13 = {
  id: "score-from-verdict",
  clause: "QTI 3.0.1 ASI §5.130 SetOutcomeValue and §5.108 SCORE (an item's score is what its rules set; no verdict reading)",
  apply: apply10,
  path: "content"
};

// ../rules/part-read/rule.ts
var literal = (set) => {
  const [v, extra] = set.children;
  if (!v || extra || v.local !== "qti-base-value" || v.text.trim() === "")
    return;
  const n = Number(v.text.trim());
  return Number.isFinite(n) ? n : undefined;
};
var keyed = (d) => d.children.some((c) => c.local === "qti-correct-response" && c.children.some((v) => v.local === "qti-value" && v.text.trim() !== ""));
var scoreSets = (rules) => rules.filter((r) => r.local === "qti-set-outcome-value" && attr(r, "identifier") === "SCORE");
var closeStart = (xml, el) => xml.lastIndexOf("</", el.end - 1);
function apply11(xml) {
  if (!xml.includes("response-processing"))
    return null;
  const root = parseXml(xml);
  if (!root || root.local !== "qti-assessment-item")
    return null;
  const all = [...descendants(root)];
  if (all.some((e) => e.local === "qti-custom-operator"))
    return null;
  const programs = all.filter((e) => e.local === "qti-response-processing");
  if (programs.length !== 1 || programs[0].parent !== root || programs[0].children.length === 0)
    return null;
  const rp = programs[0];
  const p = rp.name.includes(":") ? rp.name.slice(0, rp.name.indexOf(":") + 1) : "";
  const bound = new Set(all.filter((e) => /-interaction$/.test(e.local)).map((e) => attr(e, "response-identifier")).filter((x) => !!x));
  const parts = root.children.filter((c) => c.local === "qti-response-declaration" && bound.has(attr(c, "identifier") ?? ""));
  if (parts.length < 2)
    return null;
  const read = new Set([...descendants(rp)].map((e) => attr(e, "identifier")).filter((x) => !!x));
  const unread = parts.filter((d) => !read.has(attr(d, "identifier")));
  if (unread.length === 0)
    return null;
  if (unread.some((d) => !keyed(d)))
    return null;
  const match = (id) => `<${p}qti-match><${p}qti-variable identifier="${id}"/><${p}qti-correct identifier="${id}"/></${p}qti-match>`;
  const ids = unread.map((d) => attr(d, "identifier"));
  const readsResponse = parts.some((d) => read.has(attr(d, "identifier")));
  if (readsResponse) {
    const conds = rp.children.filter((c) => c.local === "qti-response-condition");
    if (conds.length !== 1)
      return null;
    const [ifb, ...rest] = conds[0].children;
    if (!ifb || ifb.local !== "qti-response-if" || rest.some((r) => r.local !== "qti-response-else"))
      return null;
    const cond = ifb.children[0];
    const hi = scoreSets(ifb.children.slice(1)).map(literal);
    const lo = rest.flatMap((r) => scoreSets(r.children)).map(literal);
    if (hi.length !== 1 || !(hi[0] > 0) || lo.some((v) => v !== 0))
      return null;
    const condReads = [...descendants(cond)].some((e) => e.local === "qti-variable" && parts.some((d) => attr(d, "identifier") === attr(e, "identifier")));
    if (!condReads)
      return null;
    if (cond.local === "qti-and") {
      const at = closeStart(xml, cond);
      return xml.slice(0, at) + ids.map(match).join("") + xml.slice(at);
    }
    if (cond.local === "qti-match") {
      return xml.slice(0, cond.start) + `<${p}qti-and>` + xml.slice(cond.start, cond.end) + ids.map(match).join("") + `</${p}qti-and>` + xml.slice(cond.end);
    }
    return null;
  }
  if (!rp.children.every((r) => r.local === "qti-set-outcome-value" && literal(r) !== undefined))
    return null;
  if (scoreSets(rp.children).some((r) => literal(r) !== 0))
    return null;
  const max = rp.children.filter((r) => attr(r, "identifier") === "MAXSCORE").map((r) => literal(r)).at(-1);
  const sv = (inner) => `<${p}qti-set-outcome-value identifier="SCORE">${inner}</${p}qti-set-outcome-value>`;
  const bv = (v) => `<${p}qti-base-value base-type="float">${v}</${p}qti-base-value>`;
  const ifThen = (cond, then) => `<${p}qti-response-condition><${p}qti-response-if>${cond}${then}</${p}qti-response-if></${p}qti-response-condition>`;
  let program;
  if (max === ids.length)
    program = ids.map((id) => ifThen(match(id), sv(`<${p}qti-sum><${p}qti-variable identifier="SCORE"/>${bv("1")}</${p}qti-sum>`))).join("");
  else if (max === 1)
    program = ifThen(`<${p}qti-and>${ids.map(match).join("")}</${p}qti-and>`, sv(bv("1")));
  else
    return null;
  const at = closeStart(xml, rp);
  return xml.slice(0, at) + program + xml.slice(at);
}
var rule14 = {
  id: "part-read",
  clause: "QTI 3.0.1 ASI §5.113 ResponseProcessing (outcomes assigned from the responses) as qti-pie reads it: every scored part is read",
  apply: apply11,
  path: "content"
};

// ../rules/null-not-correct/rule.ts
var closeStart2 = (xml, el) => xml.lastIndexOf("</", el.end - 1);
var openEnd = (xml, el) => xml.indexOf(">", el.attrsEnd) + 1;
var literalScore = (rules) => {
  let v;
  for (const r of rules) {
    if (r.local === "qti-set-outcome-value" && attr(r, "identifier") === "SCORE") {
      const [lit, extra] = r.children;
      if (!lit || extra || lit.local !== "qti-base-value")
        return;
      const t = attr(lit, "base-type");
      const n = Number(lit.text.trim());
      if (t !== "float" && t !== "integer" || lit.text.trim() === "" || !Number.isFinite(n))
        return;
      v = n;
    } else if ([...descendants(r)].some((d) => attr(d, "identifier") === "SCORE" && /outcome-value$/.test(d.local)))
      return;
  }
  return v;
};
function apply12(xml) {
  if (!xml.includes("qti-not"))
    return null;
  const root = parseXml(xml);
  if (!root || root.local !== "qti-assessment-item")
    return null;
  const edits = [];
  let editedTo = -1;
  for (const c of descendants(root)) {
    if (c.local !== "qti-response-condition" || c.children.length !== 2 || c.start < editedTo)
      continue;
    const [ifb, elseb] = c.children;
    if (ifb.local !== "qti-response-if" || elseb.local !== "qti-response-else")
      continue;
    const cond = ifb.children[0];
    if (!cond || cond.local !== "qti-not" || cond.children.length !== 1 || cond.end === -1 || cond.end === openEnd(xml, cond))
      continue;
    const lo = literalScore(ifb.children.slice(1));
    const hi = literalScore(elseb.children);
    if (lo === undefined || hi === undefined || !(lo < hi))
      continue;
    const inner = cond.children[0];
    const ifBody = [cond.end, closeStart2(xml, ifb)];
    const elseBody = [openEnd(xml, elseb), closeStart2(xml, elseb)];
    edits.push([cond.start, cond.end, xml.slice(inner.start, inner.end)]);
    edits.push([ifBody[0], ifBody[1], xml.slice(elseBody[0], elseBody[1])]);
    edits.push([elseBody[0], elseBody[1], xml.slice(ifBody[0], ifBody[1])]);
    editedTo = c.end;
  }
  if (edits.length === 0)
    return null;
  edits.sort((a, b) => a[0] - b[0]);
  let out = "", from = 0;
  for (const [a, b, s] of edits) {
    out += xml.slice(from, a) + s;
    from = b;
  }
  return out + xml.slice(from);
}
var rule15 = {
  id: "null-not-correct",
  clause: "QTI 3.0.1 ASI §6.38.2 ResponseIf (a NULL condition is not true), §6.9.3 and, §6.9.39 not; §4.2 NULL = no response",
  apply: apply12,
  path: "content"
};

// ../rules/map-no-mapping/xml.ts
var NAME5 = /[A-Za-z_:À-￿][-A-Za-z0-9_:.·À-￿]*/y;
var SPACE4 = /[ \t\r\n]*/y;
var decode4 = (raw) => {
  if (!raw.includes("&"))
    return raw;
  let bad = false;
  const out = raw.replace(/&(#x[0-9A-Fa-f]+|#[0-9]+|[A-Za-z][A-Za-z0-9]*);|&/g, (m, body) => {
    if (body === undefined) {
      bad = true;
      return m;
    }
    if (body[0] === "#") {
      const cp = body[1] === "x" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      if (!(cp >= 0 && cp <= 1114111)) {
        bad = true;
        return m;
      }
      return String.fromCodePoint(cp);
    }
    switch (body) {
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "amp":
        return "&";
      case "quot":
        return '"';
      case "apos":
        return "'";
      default:
        bad = true;
        return m;
    }
  });
  return bad ? undefined : out;
};
function parseXml3(xml) {
  let i = 0;
  const n = xml.length;
  let root;
  let cur;
  while (i < n) {
    const lt = xml.indexOf("<", i);
    const textEnd = lt === -1 ? n : lt;
    if (textEnd > i) {
      const raw = xml.slice(i, textEnd);
      if (cur) {
        const t = decode4(raw);
        if (t === undefined)
          return;
        cur.text += t;
      } else if (raw.trim() !== "")
        return;
    }
    if (lt === -1)
      break;
    i = lt;
    if (xml.startsWith("<!--", i)) {
      const e = xml.indexOf("-->", i + 4);
      if (e === -1)
        return;
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<![CDATA[", i)) {
      const e = xml.indexOf("]]>", i + 9);
      if (e === -1 || !cur)
        return;
      cur.text += xml.slice(i + 9, e);
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<?", i)) {
      const e = xml.indexOf("?>", i + 2);
      if (e === -1)
        return;
      i = e + 2;
      continue;
    }
    if (xml.startsWith("<!", i))
      return;
    if (xml[i + 1] === "/") {
      NAME5.lastIndex = i + 2;
      const m = NAME5.exec(xml);
      if (!m || !cur || m[0] !== cur.name)
        return;
      SPACE4.lastIndex = i + 2 + m[0].length;
      SPACE4.exec(xml);
      if (xml[SPACE4.lastIndex] !== ">")
        return;
      cur.closeStart = i;
      i = SPACE4.lastIndex + 1;
      cur.end = i;
      cur = cur.parent;
      continue;
    }
    NAME5.lastIndex = i + 1;
    const m = NAME5.exec(xml);
    if (!m)
      return;
    const name = m[0];
    let j = i + 1 + name.length;
    let attrsEnd = j;
    const attrs = [];
    let selfClosing = false;
    for (;; ) {
      SPACE4.lastIndex = j;
      SPACE4.exec(xml);
      const spaced = SPACE4.lastIndex > j;
      j = SPACE4.lastIndex;
      if (xml[j] === ">") {
        j += 1;
        break;
      }
      if (xml[j] === "/" && xml[j + 1] === ">") {
        j += 2;
        selfClosing = true;
        break;
      }
      if (!spaced)
        return;
      NAME5.lastIndex = j;
      const a = NAME5.exec(xml);
      if (!a)
        return;
      const aStart = j;
      j += a[0].length;
      SPACE4.lastIndex = j;
      SPACE4.exec(xml);
      j = SPACE4.lastIndex;
      if (xml[j] !== "=")
        return;
      SPACE4.lastIndex = j + 1;
      SPACE4.exec(xml);
      j = SPACE4.lastIndex;
      const q = xml[j];
      if (q !== '"' && q !== "'")
        return;
      const close = xml.indexOf(q, j + 1);
      if (close === -1)
        return;
      const rawValue = xml.slice(j + 1, close);
      if (rawValue.includes("<"))
        return;
      const value = decode4(rawValue);
      if (value === undefined)
        return;
      if (attrs.some((x) => x.name === a[0]))
        return;
      attrs.push({ name: a[0], value: value.replace(/[\t\r\n]/g, " "), start: aStart, valueStart: j + 1, valueEnd: close });
      j = close + 1;
      attrsEnd = j;
    }
    const colon = name.indexOf(":");
    const el = { name, local: colon === -1 ? name : name.slice(colon + 1), attrs, children: [], start: i, attrsEnd, end: -1, contentStart: j, closeStart: -1, text: "", parent: cur };
    if (cur)
      cur.children.push(el);
    else if (root)
      return;
    else
      root = el;
    if (!selfClosing)
      cur = el;
    else {
      el.end = j;
      el.closeStart = j;
    }
    i = j;
  }
  return cur === undefined ? root : undefined;
}
var attr3 = (el, name) => el.attrs.find((a) => a.name === name)?.value;
function* descendants3(el) {
  for (const c of el.children) {
    yield c;
    yield* descendants3(c);
  }
}

// ../rules/map-no-mapping/rule.ts
var collapse2 = (s) => s.replace(/[\t\n\r ]+/g, " ").trim();
var kids = (el, local) => el.children.filter((c) => c.local === local);
var prefixOf = (el) => el.name.slice(0, el.name.length - el.local.length);
var attrText = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;").replace(/\t/g, "&#9;").replace(/\n/g, "&#10;").replace(/\r/g, "&#13;");
var escapeId = (s) => attrText(s);
var templateName = (uri) => collapse2(uri).replace(/^.*\//, "").replace(/\.xml$/, "");
var rule16 = {
  id: "map-no-mapping",
  clause: "QTI 3.0.1 IM §6.9.47 qti-map-response (mapping must be declared), §5.88 Mapping, §2.5 match_correct template",
  apply(xml) {
    if (!xml.includes("map-response") && !xml.includes("map_response"))
      return null;
    const root = parseXml3(xml);
    if (!root || root.local !== "qti-assessment-item")
      return null;
    const decls = new Map;
    for (const d of kids(root, "qti-response-declaration")) {
      const id = collapse2(attr3(d, "identifier") ?? "");
      if (!decls.has(id))
        decls.set(id, d);
    }
    const unmapped = (id) => {
      const d = decls.get(id);
      if (!d)
        return;
      if (kids(d, "qti-mapping").length > 0)
        return;
      if (collapse2(attr3(d, "cardinality") ?? "") === "record")
        return;
      return d;
    };
    const keyOf = (d) => {
      if (collapse2(attr3(d, "cardinality") ?? "") !== "single")
        return;
      const cr = kids(d, "qti-correct-response");
      if (cr.length !== 1)
        return;
      const values = [...new Set(kids(cr[0], "qti-value").map((v) => v.text))].filter((v) => v !== "");
      return values.length > 0 ? values : undefined;
    };
    const edits = [];
    const mapped = new Set;
    const addMapping = (d, key) => {
      if (mapped.has(d))
        return;
      mapped.add(d);
      const p = prefixOf(d);
      const cr = kids(d, "qti-correct-response")[0];
      const entries = key.map((v) => `<${p}qti-map-entry map-key="${attrText(v)}" mapped-value="1" case-sensitive="true"/>`).join("");
      edits.push({ start: cr.end, end: cr.end, text: `<${p}qti-mapping default-value="0" upper-bound="1">${entries}</${p}qti-mapping>` });
    };
    const rps = kids(root, "qti-response-processing");
    if (rps.length !== 1)
      return null;
    const rp = rps[0];
    const ownRules = rp.children.length > 0;
    if (ownRules) {
      for (const mr of descendants3(rp)) {
        if (mr.local !== "qti-map-response")
          continue;
        const id = collapse2(attr3(mr, "identifier") ?? "");
        const d = unmapped(id);
        if (!d)
          continue;
        const key = keyOf(d);
        if (key) {
          addMapping(d, key);
          continue;
        }
        const set = mr.parent;
        if (!set || set.local !== "qti-set-outcome-value")
          continue;
        const p = prefixOf(set);
        const out = collapse2(attr3(set, "identifier") ?? "");
        const outDecl = kids(root, "qti-outcome-declaration").find((o) => collapse2(attr3(o, "identifier") ?? "") === out);
        const bt = collapse2(attr3(outDecl ?? set, "base-type") ?? "") === "integer" ? "integer" : "float";
        const sv = (v) => `<${p}qti-set-outcome-value identifier="${escapeId(out)}"><${p}qti-base-value base-type="${bt}">${v}</${p}qti-base-value></${p}qti-set-outcome-value>`;
        const x = escapeId(id);
        const text = `<${p}qti-response-condition><${p}qti-response-if><${p}qti-match><${p}qti-variable identifier="${x}"/><${p}qti-correct identifier="${x}"/></${p}qti-match>` + `${sv("1")}</${p}qti-response-if><${p}qti-response-else>${sv("0")}</${p}qti-response-else></${p}qti-response-condition>`;
        edits.push({ start: set.start, end: set.end, text });
      }
    } else {
      const t = rp.attrs.find((a) => a.name === "template");
      if (!t)
        return null;
      const name = templateName(t.value);
      if (name !== "map_response")
        return null;
      const d = unmapped("RESPONSE");
      if (!d)
        return null;
      const key = keyOf(d);
      if (key)
        addMapping(d, key);
      else {
        const raw = xml.slice(t.valueStart, t.valueEnd);
        const at = raw.lastIndexOf("map_response");
        if (at === -1)
          return null;
        edits.push({ start: t.valueStart + at, end: t.valueStart + at + "map_response".length, text: "match_correct" });
      }
    }
    if (edits.length === 0)
      return null;
    edits.sort((a, b) => b.start - a.start);
    let out = xml;
    for (const e of edits)
      out = out.slice(0, e.start) + e.text + out.slice(e.end);
    return out === xml ? null : out;
  }
};

// ../rules/text-entry-single/rule.ts
var TEXT_BASES = new Set(["string", "integer", "float"]);
var CONTAINERS = new Set(["multiple", "ordered"]);
var COMPARISONS2 = new Set([
  "qti-match",
  "qti-string-match",
  "qti-equal",
  "qti-equal-rounded",
  "qti-substring",
  "qti-lt",
  "qti-gt",
  "qti-lte",
  "qti-gte"
]);
var UNARY = new Set(["qti-is-null", "qti-pattern-match"]);
var SINGLE_VALUED = new Set([
  "qti-base-value",
  "qti-index",
  "qti-random-integer",
  "qti-random-float",
  "qti-math-constant",
  "qti-field-value",
  "qti-sum",
  "qti-product",
  "qti-subtract",
  "qti-divide",
  "qti-power",
  "qti-integer-divide",
  "qti-integer-modulus",
  "qti-truncate",
  "qti-round",
  "qti-round-to",
  "qti-integer-to-float",
  "qti-substring",
  "qti-string-match",
  "qti-match"
]);
var READERS = new Set(["qti-variable", "qti-correct", "qti-default", "qti-map-response"]);
var card = (d) => (attr(d, "cardinality") ?? "single").trim();
function apply13(xml) {
  if (!/cardinality\s*=\s*["']\s*(multiple|ordered)/.test(xml))
    return null;
  const root = parseXml(xml);
  if (!root || root.local !== "qti-assessment-item")
    return null;
  const all = [...descendants(root)];
  const decls = new Map;
  for (const d of root.children) {
    if (d.local === "qti-response-declaration" || d.local === "qti-outcome-declaration" || d.local === "qti-template-declaration" || d.local === "qti-context-declaration") {
      const id = attr(d, "identifier");
      if (id !== undefined)
        decls.set(id, d);
    }
  }
  const rp = root.children.find((c) => c.local === "qti-response-processing");
  const explicitProgram = rp !== undefined && attr(rp, "template") === undefined && attr(rp, "template-location") === undefined && rp.children.length > 0;
  const binders = new Map;
  for (const el of all) {
    if (!el.local.endsWith("-interaction"))
      continue;
    const id = attr(el, "response-identifier") ?? attr(el, "responseIdentifier");
    if (id === undefined)
      continue;
    binders.set(id, [...binders.get(id) ?? [], el.local]);
  }
  const singleOperand = (op, self) => {
    if (op.local === "qti-variable" || op.local === "qti-correct" || op.local === "qti-default") {
      const id = attr(op, "identifier");
      if (id === self)
        return true;
      const d = id === undefined ? undefined : decls.get(id);
      return d !== undefined && card(d) === "single";
    }
    return SINGLE_VALUED.has(op.local);
  };
  const correctCount = (id) => {
    const cr = decls.get(id)?.children.find((c) => c.local === "qti-correct-response");
    return cr === undefined ? 0 : cr.children.filter((c) => c.local === "qti-value").length;
  };
  const readsAsSingle = (ref, self) => {
    const p = ref.parent;
    if (p === undefined)
      return false;
    if (ref.local === "qti-map-response")
      return true;
    if (ref.local === "qti-default")
      return false;
    if (ref.local === "qti-correct" && correctCount(self) !== 1)
      return false;
    if (p.local === "qti-custom-operator" || UNARY.has(p.local))
      return true;
    if (COMPARISONS2.has(p.local)) {
      if (p.children.length !== 2)
        return false;
      const other = p.children[0] === ref ? p.children[1] : p.children[0];
      return singleOperand(other, self);
    }
    if (p.local === "qti-member")
      return p.children[0] === ref;
    return false;
  };
  const edits = [];
  for (const d of root.children) {
    if (d.local !== "qti-response-declaration")
      continue;
    const id = attr(d, "identifier");
    if (id === undefined || !CONTAINERS.has(card(d)) || !TEXT_BASES.has((attr(d, "base-type") ?? "").trim()))
      continue;
    if (decls.get(id) !== d)
      continue;
    const by = binders.get(id);
    if (by === undefined || by.length !== 1 || by[0] !== "qti-text-entry-interaction")
      continue;
    if (!explicitProgram)
      continue;
    const refs = all.filter((el) => READERS.has(el.local) && attr(el, "identifier") === id);
    if (!refs.every((r) => readsAsSingle(r, id)))
      continue;
    const a = d.attrs.find((x) => x.name === "cardinality");
    edits.push({ at: a.valueStart, end: a.valueEnd });
  }
  if (edits.length === 0)
    return null;
  let out = "", from = 0;
  for (const e of edits) {
    out += xml.slice(from, e.at) + "single";
    from = e.end;
  }
  return out + xml.slice(from);
}
var rule17 = {
  id: "text-entry-single",
  clause: "QTI 3.0.1 ASI §5.15.7 TextEntryInteraction: its response variable is of single cardinality",
  apply: apply13,
  path: "content"
};

// ../rules/multi-correct-single/xml.ts
var NAME6 = /[A-Za-z_:À-￿][-A-Za-z0-9_:.·À-￿]*/y;
var SPACE5 = /[ \t\r\n]*/y;
var decode5 = (raw) => {
  if (!raw.includes("&"))
    return raw;
  let bad = false;
  const out = raw.replace(/&(#x[0-9A-Fa-f]+|#[0-9]+|[A-Za-z][A-Za-z0-9]*);|&/g, (m, body) => {
    if (body === undefined) {
      bad = true;
      return m;
    }
    if (body[0] === "#") {
      const cp = body[1] === "x" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      if (!(cp >= 0 && cp <= 1114111)) {
        bad = true;
        return m;
      }
      return String.fromCodePoint(cp);
    }
    switch (body) {
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "amp":
        return "&";
      case "quot":
        return '"';
      case "apos":
        return "'";
      default:
        bad = true;
        return m;
    }
  });
  return bad ? undefined : out;
};
function parseXml4(xml) {
  let i = 0;
  const n = xml.length;
  let root;
  let cur;
  while (i < n) {
    const lt = xml.indexOf("<", i);
    const textEnd = lt === -1 ? n : lt;
    if (textEnd > i) {
      const raw = xml.slice(i, textEnd);
      if (cur) {
        const t = decode5(raw);
        if (t === undefined)
          return;
        cur.text += t;
      } else if (raw.trim() !== "")
        return;
    }
    if (lt === -1)
      break;
    i = lt;
    if (xml.startsWith("<!--", i)) {
      const e = xml.indexOf("-->", i + 4);
      if (e === -1)
        return;
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<![CDATA[", i)) {
      const e = xml.indexOf("]]>", i + 9);
      if (e === -1 || !cur)
        return;
      cur.text += xml.slice(i + 9, e);
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<?", i)) {
      const e = xml.indexOf("?>", i + 2);
      if (e === -1)
        return;
      i = e + 2;
      continue;
    }
    if (xml.startsWith("<!", i))
      return;
    if (xml[i + 1] === "/") {
      NAME6.lastIndex = i + 2;
      const m = NAME6.exec(xml);
      if (!m || !cur || m[0] !== cur.name)
        return;
      SPACE5.lastIndex = i + 2 + m[0].length;
      SPACE5.exec(xml);
      if (xml[SPACE5.lastIndex] !== ">")
        return;
      cur.closeStart = i;
      i = SPACE5.lastIndex + 1;
      cur.end = i;
      cur = cur.parent;
      continue;
    }
    NAME6.lastIndex = i + 1;
    const m = NAME6.exec(xml);
    if (!m)
      return;
    const name = m[0];
    let j = i + 1 + name.length;
    let attrsEnd = j;
    const attrs = [];
    let selfClosing = false;
    for (;; ) {
      SPACE5.lastIndex = j;
      SPACE5.exec(xml);
      const spaced = SPACE5.lastIndex > j;
      j = SPACE5.lastIndex;
      if (xml[j] === ">") {
        j += 1;
        break;
      }
      if (xml[j] === "/" && xml[j + 1] === ">") {
        j += 2;
        selfClosing = true;
        break;
      }
      if (!spaced)
        return;
      NAME6.lastIndex = j;
      const a = NAME6.exec(xml);
      if (!a)
        return;
      const aStart = j;
      j += a[0].length;
      SPACE5.lastIndex = j;
      SPACE5.exec(xml);
      j = SPACE5.lastIndex;
      if (xml[j] !== "=")
        return;
      SPACE5.lastIndex = j + 1;
      SPACE5.exec(xml);
      j = SPACE5.lastIndex;
      const q = xml[j];
      if (q !== '"' && q !== "'")
        return;
      const close = xml.indexOf(q, j + 1);
      if (close === -1)
        return;
      const rawValue = xml.slice(j + 1, close);
      if (rawValue.includes("<"))
        return;
      const value = decode5(rawValue);
      if (value === undefined)
        return;
      if (attrs.some((x) => x.name === a[0]))
        return;
      attrs.push({ name: a[0], value: value.replace(/[\t\r\n]/g, " "), start: aStart, valueStart: j + 1, valueEnd: close });
      j = close + 1;
      attrsEnd = j;
    }
    const colon = name.indexOf(":");
    const el = { name, local: colon === -1 ? name : name.slice(colon + 1), attrs, children: [], start: i, attrsEnd, end: -1, contentStart: j, closeStart: -1, text: "", parent: cur };
    if (cur)
      cur.children.push(el);
    else if (root)
      return;
    else
      root = el;
    if (!selfClosing)
      cur = el;
    else {
      el.end = j;
      el.closeStart = j;
    }
    i = j;
  }
  return cur === undefined ? root : undefined;
}
var attr4 = (el, name) => el.attrs.find((a) => a.name === name)?.value;
function* descendants4(el) {
  for (const c of el.children) {
    yield c;
    yield* descendants4(c);
  }
}

// ../rules/multi-correct-single/rule.ts
class Unhandled extends Error {
  constructor(message) {
    super(`multi-correct-single: ${message}`);
  }
}
var FIRST_VALUE = new Set([
  "qti-equal",
  "qti-equal-rounded",
  "qti-gt",
  "qti-gte",
  "qti-lt",
  "qti-lte",
  "qti-duration-lt",
  "qti-duration-gte"
]);
var MATCH_TEMPLATES = new Set(["match_correct", "CC2_match"]);
var collapse3 = (s) => s.replace(/[\t\n\r ]+/g, " ").trim();
var isTrue = (v) => v !== undefined && (collapse3(v) === "true" || collapse3(v) === "1");
var kids2 = (el, local) => el.children.filter((c) => c.local === local);
var ENTITY = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
var textOf2 = (raw) => raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>|<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<[^>]*>|&(#x[0-9A-Fa-f]+|#[0-9]+|[A-Za-z]+);/g, (_m, cdata, ref) => cdata ?? (ref === undefined ? "" : ref[0] === "#" ? characterOf(ref, `&${ref};`) : ENTITY[ref] ?? `&${ref};`));
var escapeText = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function numericSpelling(value, baseType) {
  const normalized = value.replace(/[\u200b\ufeff\u200c\u200d]/g, "").replace(/[\s\u00a0]+/g, " ").trim().replace(/[\u2018\u2019\u201b\u02bc]/g, "'").replace(/[\u201c\u201d\u201f]/g, '"').replace(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212\u00ad]/g, "-");
  const text = /^[+-]?\d{1,3}(?:,\d{3})+(?=(\.\d*)?$)/.test(normalized) ? normalized.replace(/,/g, "") : normalized;
  if (baseType === "integer") {
    const m = /^([+-]?)0*(0|[1-9]\d*)(?:\.0*)?$/.exec(text);
    return m ? m[1] === "-" && m[2] !== "0" ? `-${m[2]}` : m[2] : undefined;
  }
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(text))
    return;
  const n = Number(text);
  return Number.isFinite(n) ? String(n) : undefined;
}
var LOCAL_OPERATOR = "com.alpha-1edtech.AlgebraicEquivalence";
var OUTSIDE_GRADER = "com.alpha-1edtech.ExternalApiScore";
var READINGS = new Set(["normalize-text", "read-integer", "read-number"].map((name) => `tag:superbuilders.school,2026:qti/custom-operator/${name}`));
var isReading = (el) => el !== undefined && el !== null && el.local === "qti-custom-operator" && READINGS.has((attr4(el, "definition") ?? "").trim());
var throughReadings = (el) => {
  let op = el.parent;
  while (isReading(op))
    op = op.parent;
  return op;
};
var unwrapped = (el) => {
  let read = el;
  while (isReading(read) && read.children.length === 1)
    read = read.children[0];
  return read;
};
function rewrite(xml, mode) {
  try {
    return run(xml, mode);
  } catch (e) {
    if (e instanceof Unhandled)
      return null;
    throw e;
  }
}
function unhandled(xml, mode) {
  try {
    run(xml, mode);
    return;
  } catch (e) {
    if (e instanceof Unhandled)
      return e.message;
    throw e;
  }
}
function run(xml, mode) {
  {
    if (!xml.includes("qti-correct-response"))
      return null;
    const root = parseXml4(xml);
    if (!root || root.local !== "qti-assessment-item")
      return null;
    const prefix = root.name.slice(0, root.name.length - root.local.length);
    const edits = [];
    const affected = new Map;
    const multiple = new Set;
    const firstNumberKept = new Set;
    const operators = [...descendants4(root)].filter((e) => e.local === "qti-custom-operator" && !isReading(e)).map((e) => attr4(e, "class") ?? "");
    const correctIsNull = operators.some((c) => c !== LOCAL_OPERATOR);
    if (mode === "store" && operators.includes(OUTSIDE_GRADER))
      return null;
    const decls = kids2(root, "qti-response-declaration");
    const processings = kids2(root, "qti-response-processing");
    if (processings.length > 1)
      throw new Unhandled("several qti-response-processing");
    const rp = processings[0];
    const readsAsText = (id) => [...rp ? descendants4(rp) : []].every((el) => {
      if (attr4(el, "identifier") !== id || !["qti-variable", "qti-correct", "qti-map-response", "qti-default"].includes(el.local))
        return true;
      const op = throughReadings(el);
      if (op.local === "qti-is-null")
        return true;
      if (op.local !== "qti-match" && op.local !== "qti-string-match")
        return false;
      return op.children.map(unwrapped).every((c) => (c.local === "qti-variable" || c.local === "qti-correct") && attr4(c, "identifier") === id || c.local === "qti-base-value" && collapse3(attr4(c, "base-type") ?? "") === "string");
    });
    for (const decl of decls) {
      if (collapse3(attr4(decl, "cardinality") ?? "") !== "single")
        continue;
      const corrects = kids2(decl, "qti-correct-response");
      if (corrects.length !== 1)
        continue;
      const values = kids2(corrects[0], "qti-value");
      if (values.length < 2)
        continue;
      const identifier = attr4(decl, "identifier") ?? "";
      if (affected.has(identifier))
        throw new Unhandled(`two single declarations of ${identifier} with several values`);
      const raw = (v) => xml.slice(v.contentStart, v.closeStart);
      const texts = values.map((v) => textOf2(raw(v)));
      const firstNonEmpty = Math.max(0, texts.findIndex((t) => t !== ""));
      const bound = [...descendants4(root)].filter((e) => e.local.endsWith("-interaction") && attr4(e, "response-identifier") === identifier);
      if (bound.some((e) => [attr4(e, "max-choices"), attr4(e, "max-associations")].some((m) => m !== undefined && collapse3(m) !== "1"))) {
        const c = decl.attrs.find((a) => a.name === "cardinality");
        edits.push({ start: c.valueStart, end: c.valueEnd, text: "multiple" });
        multiple.add(identifier);
        continue;
      }
      const declared = attr4(decl, "base-type") ?? "string";
      const numbers = texts.map((t) => t !== "" && (declared === "integer" || declared === "float") ? numericSpelling(t, declared) : undefined);
      const textual = (declared === "integer" || declared === "float") && texts.some((t, i) => t !== "" && numbers[i] === undefined) && readsAsText(identifier);
      if (textual) {
        const b = decl.attrs.find((a) => a.name === "base-type");
        edits.push({ start: b.valueStart, end: b.valueEnd, text: "string" });
      }
      const baseType = textual ? "string" : declared;
      const numeric = baseType === "integer" || baseType === "float";
      const spelled = numeric ? numbers : texts.map(() => {
        return;
      });
      const k = numeric && spelled.some((n) => n !== undefined) ? spelled.findIndex((n) => n !== undefined) : firstNonEmpty;
      const content = (i) => numeric ? spelled[i] ?? escapeText(texts[i]) : escapeText(texts[i]);
      const baseValueOf = (i) => `<${prefix}qti-base-value base-type="${baseType}">${content(i)}</${prefix}qti-base-value>`;
      const kept = baseValueOf(k);
      const others = [];
      const dropped = [];
      texts.forEach((t, i) => {
        if (t === "")
          return;
        if (numeric && spelled[i] === undefined) {
          dropped.push(t);
          return;
        }
        const b = baseValueOf(i);
        if (b !== kept && !others.includes(b))
          others.push(b);
        const plain = `<${prefix}qti-base-value base-type="string">${numbers[i]}</${prefix}qti-base-value>`;
        if (textual && numbers[i] !== undefined && plain !== kept && !others.includes(plain))
          others.push(plain);
      });
      if (k !== firstNonEmpty)
        firstNumberKept.add(identifier);
      const lexical = baseType === "integer" ? /^[ \t\r\n]*[+-]?\d+[ \t\r\n]*$/ : /^[ \t\r\n]*([+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?|-?INF|NaN)[ \t\r\n]*$/;
      if (numeric && spelled[k] !== undefined && !lexical.test(raw(values[k]))) {
        edits.push({ start: values[k].contentStart, end: values[k].closeStart, text: spelled[k] });
      }
      affected.set(identifier, { identifier, others, dropped });
      const last = values[values.length - 1];
      if (k > 0)
        edits.push({ start: values[0].start, end: values[k].start, text: "" });
      if (values[k] !== last)
        edits.push({ start: values[k].end, end: last.end, text: "" });
    }
    if (affected.size === 0 && multiple.size === 0)
      return null;
    const anyOf = (op, correct, a, opText = xml.slice(op.start, op.end), correctAt = correct.start - op.start) => a.others.length === 0 ? opText : `<${prefix}qti-or>${opText}${a.others.map((b) => opText.slice(0, correctAt) + b + opText.slice(correctAt + (correct.end - correct.start))).join("")}</${prefix}qti-or>`;
    const matchOf = (identifier) => {
      const op = `<${prefix}qti-match><${prefix}qti-variable identifier="${identifier}"/>`;
      const correct = `<${prefix}qti-correct identifier="${identifier}"/>`;
      const text = `${op}${correct}</${prefix}qti-match>`;
      const a = affected.get(identifier);
      if (!a || a.others.length === 0)
        return text;
      return `<${prefix}qti-or>${text}${a.others.map((b) => `${op}${b}</${prefix}qti-match>`).join("")}</${prefix}qti-or>`;
    };
    const scoreIfElse = (condition) => {
      const set = (v) => `<${prefix}qti-set-outcome-value identifier="SCORE"><${prefix}qti-base-value base-type="float">${v}</${prefix}qti-base-value></${prefix}qti-set-outcome-value>`;
      return `<${prefix}qti-response-condition><${prefix}qti-response-if>${condition}${set("1")}</${prefix}qti-response-if><${prefix}qti-response-else>${set("0")}</${prefix}qti-response-else></${prefix}qti-response-condition>`;
    };
    for (const el of descendants4(root)) {
      if (el.local !== "qti-correct" || !affected.has(attr4(el, "identifier") ?? ""))
        continue;
      if (!rp || !(el.start > rp.start && el.end <= rp.end))
        throw new Unhandled("qti-correct outside qti-response-processing");
    }
    for (const el of rp ? descendants4(rp) : []) {
      const id = attr4(el, "identifier") ?? "";
      if (!multiple.has(id) || el.local !== "qti-variable" && el.local !== "qti-correct" && el.local !== "qti-map-response")
        continue;
      const op = throughReadings(el);
      const operands = op.children.map(unwrapped);
      const pair = operands.length === 2 && operands.every((c) => attr4(c, "identifier") === id) && operands.some((c) => c.local === "qti-variable") && operands.some((c) => c.local === "qti-correct");
      if (!(op.local === "qti-is-null" || op.local === "qti-match" && pair))
        throw new Unhandled(`a multiple response read under ${op.local}`);
    }
    if (correctIsNull) {} else if (rp && rp.children.length > 0) {
      for (const el of descendants4(rp)) {
        if (el.local !== "qti-correct")
          continue;
        const a = affected.get(attr4(el, "identifier") ?? "");
        if (!a)
          continue;
        const op = throughReadings(el);
        if (FIRST_VALUE.has(op.local)) {
          if (firstNumberKept.has(a.identifier))
            throw new Unhandled(`${op.local} read a text key first`);
          continue;
        }
        const expands = op.local === "qti-match" || op.local === "qti-custom-operator" || op.local === "qti-string-match" && !isTrue(attr4(op, "substring"));
        const firstOnly = op.local === "qti-string-match";
        if (!expands && !firstOnly)
          throw new Unhandled(`qti-correct under ${op.local}`);
        if (!expands || a.others.length === 0)
          continue;
        const nested = [...descendants4(op)].filter((d) => d.local === "qti-correct" && affected.has(attr4(d, "identifier") ?? ""));
        if (nested.length !== 1)
          throw new Unhandled(`${op.local} reads several affected correct responses`);
        edits.push({ start: op.start, end: op.end, text: anyOf(op, el, a) });
      }
    } else if (rp) {
      const template = attr4(rp, "template");
      const name = template === undefined ? undefined : template.trim().replace(/^.*\//, "").replace(/\.xml$/, "");
      const a = affected.get("RESPONSE");
      if (name === "CC2_match_basic" && a)
        throw new Unhandled("CC2_match_basic over RESPONSE");
      if (name !== undefined && MATCH_TEMPLATES.has(name) && a && a.others.length > 0) {
        const kept = rp.attrs.filter((x) => x.name !== "template" && x.name !== "template-location");
        const start = `<${rp.name}${kept.map((x) => " " + xml.slice(x.start, x.valueEnd + 1)).join("")}>`;
        edits.push({ start: rp.start, end: rp.end, text: `${start}${scoreIfElse(matchOf("RESPONSE"))}</${rp.name}>` });
      }
    } else if ([...affected.values()].some((a) => a.others.length > 0)) {
      throw new Unhandled("no qti-response-processing (rp-declare writes it first)");
    }
    edits.sort((x, y) => x.start - y.start);
    for (let i = 1;i < edits.length; i++) {
      if (edits[i].start < edits[i - 1].end)
        throw new Unhandled("overlapping edits");
    }
    let out = xml;
    for (const e of [...edits].reverse())
      out = out.slice(0, e.start) + e.text + out.slice(e.end);
    return out === xml ? null : out;
  }
}
var CLAUSE = "QTI 3.0.1 IM §8.17 CardinalityEnum (single: a single value), §5.35 CorrectResponse; §2.11.3 qti-or/qti-match";
var rule18 = { id: "multi-correct-single", clause: CLAUSE, path: "content", apply: (xml) => rewrite(xml, "store") };
var outsideRule = { id: "multi-correct-outside", clause: CLAUSE, path: "shim", apply: (xml) => rewrite(xml, "memory") };

// ../rules/string-numeric/rule.ts
var NUMERIC_PARENTS = new Set(["qti-equal", "qti-equal-rounded", "qti-gt", "qti-lt", "qti-gte", "qti-lte", "qti-is-null"]);
var NUMERAL = /^\s*-?\d+(?:\.\d+)?\s*$/;
var RESP = /<qti-response-declaration\b([^>]*?)(\/?)>/g;
var attr5 = (attrs, name) => {
  const m = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(attrs);
  return m ? { value: m[1] ?? m[2], at: m.index, len: m[0].length } : null;
};
function readsIn(xml) {
  const reads = new Map;
  const start = xml.search(/<qti-response-processing\b/);
  if (start < 0)
    return reads;
  const end = xml.indexOf("</qti-response-processing", start);
  const rp = xml.slice(start, end < 0 ? xml.length : end);
  const stack = [];
  for (const m of rp.matchAll(/<!--[\s\S]*?-->|<(\/?)([A-Za-z][\w:.-]*)\b([^>]*?)(\/?)>/g)) {
    if (m[2] === undefined)
      continue;
    const [, close, name, attrs, self] = m;
    if (close) {
      stack.pop();
      continue;
    }
    const id = name === "qti-set-outcome-value" || name === "qti-lookup-outcome-value" ? undefined : attr5(attrs, "identifier")?.value;
    if (id !== undefined) {
      const l = reads.get(id) ?? [];
      l.push(name === "qti-variable" || name === "qti-correct" ? stack.at(-1) ?? "" : name);
      reads.set(id, l);
    }
    if (!self)
      stack.push(name);
  }
  return reads;
}
function apply14(xml) {
  let reads = null;
  const edits = [];
  for (const m of xml.matchAll(RESP)) {
    if (m[2] === "/")
      continue;
    const attrs = m[1];
    const bt = attr5(attrs, "base-type"), card = attr5(attrs, "cardinality"), id = attr5(attrs, "identifier");
    if (!bt || bt.value !== "string" || !id || card && card.value !== "single")
      continue;
    const bodyStart = m.index + m[0].length;
    const bodyEnd = xml.indexOf("</qti-response-declaration", bodyStart);
    if (bodyEnd < 0)
      continue;
    const body = xml.slice(bodyStart, bodyEnd);
    if (/<qti-mapping\b|<qti-area-mapping\b/.test(body))
      continue;
    const values = [...body.matchAll(/<qti-value\b[^>]*>([^<]*)<\/qti-value>/g)].map((v) => v[1]);
    if (values.length === 0 || !values.every((v) => NUMERAL.test(v)))
      continue;
    reads ??= readsIn(xml);
    const parents = reads.get(id.value) ?? [];
    if (parents.length === 0 || !parents.every((p) => NUMERIC_PARENTS.has(p)))
      continue;
    if (!parents.some((p) => p !== "qti-is-null"))
      continue;
    const attrsAt = m.index + "<qti-response-declaration".length;
    const valueAt = xml.indexOf("string", attrsAt + bt.at);
    edits.push([valueAt, valueAt + "string".length, "float"]);
  }
  if (edits.length === 0)
    return null;
  let out = "", at = 0;
  for (const [a, b, s] of edits) {
    out += xml.slice(at, a) + s;
    at = b;
  }
  return out + xml.slice(at);
}
var rule19 = {
  id: "string-numeric",
  clause: "QTI 3.0.1 IM 6.9.13-6.9.18 (numeric comparison operands are single float/integer); BaseTypeEnum float on a text-entry response",
  apply: apply14,
  path: "content"
};

// ../rules/empty-default/rule.ts
var DECL = /<qti-(outcome|template)-declaration\b([^>]*?)(\/?)>/g;
var BASE_TYPE = /\bbase-type\s*=\s*(?:"([^"]*)"|'([^']*)')/;
var DEFAULT = /<qti-default-value\b[^>]*?(?:\/>|>([\s\S]*?)<\/qti-default-value\s*>)/y;
var NO_VALUE = /^(?:\s|<!--[\s\S]*?-->|<qti-value\b[^>]*?\/>|<qti-value\b[^>]*?>\s*<\/qti-value\s*>)*$/;
function apply15(xml) {
  const cuts = [];
  for (const m of xml.matchAll(DECL)) {
    if (m[3] === "/")
      continue;
    const bt = BASE_TYPE.exec(m[2]);
    const baseType = bt ? (bt[1] ?? bt[2]).trim() : null;
    if (baseType === null || baseType === "string")
      continue;
    const kind = m[1];
    const start = m.index + m[0].length;
    const end = xml.indexOf(`</qti-${kind}-declaration`, start);
    if (end < 0)
      continue;
    let i = start;
    while (i < end) {
      const ws = /\s*(?:<!--[\s\S]*?-->\s*)*/y;
      ws.lastIndex = i;
      ws.exec(xml);
      i = ws.lastIndex;
      break;
    }
    DEFAULT.lastIndex = i;
    const d = DEFAULT.exec(xml);
    if (!d || d.index !== i || DEFAULT.lastIndex > end)
      continue;
    if (d[1] === undefined || NO_VALUE.test(d[1]))
      cuts.push([i, DEFAULT.lastIndex]);
  }
  if (cuts.length === 0)
    return null;
  let out = "", at = 0;
  for (const [a, b] of cuts) {
    out += xml.slice(at, a);
    at = b;
  }
  return out + xml.slice(at);
}
var rule20 = {
  id: "empty-default",
  clause: "QTI 3.0.1 ASI OutcomeDeclaration/TemplateDeclaration DefaultValue (1..* Value of the base type; absent default = NULL)",
  apply: apply15,
  path: "content"
};

// ../rules/case-sensitive-explicit/rule.ts
var cased = (s) => {
  for (const ch of s)
    if (ch.toLowerCase() !== ch.toUpperCase())
      return true;
  return false;
};
function apply16(xml) {
  if (!xml.includes("qti-string-match") && !xml.includes("qti-map-entry"))
    return null;
  const root = parseXml(xml);
  if (!root || root.local !== "qti-assessment-item")
    return null;
  const at = [];
  for (const el of descendants(root)) {
    if (el.local === "qti-string-match" && attr(el, "case-sensitive") === undefined)
      at.push(el.start + 1 + el.name.length);
  }
  for (const decl of root.children) {
    if (decl.local !== "qti-response-declaration" || attr(decl, "base-type")?.trim() !== "string")
      continue;
    for (const mapping of decl.children) {
      if (mapping.local !== "qti-mapping")
        continue;
      for (const e of mapping.children) {
        if (e.local !== "qti-map-entry" || attr(e, "case-sensitive") !== undefined)
          continue;
        const key = attr(e, "map-key");
        if (key !== undefined && cased(key))
          at.push(e.start + 1 + e.name.length);
      }
    }
  }
  if (at.length === 0)
    return null;
  at.sort((a, b) => a - b);
  let out = "", from = 0;
  for (const i of at) {
    out += xml.slice(from, i) + ` case-sensitive="true"`;
    from = i;
  }
  return out + xml.slice(from);
}
var rule21 = {
  id: "case-sensitive-explicit",
  clause: "QTI 3.0.1 ASI §7.21.3 MapEntry.caseSensitive (default false) and XSD qti-string-match/@case-sensitive (required)",
  apply: apply16,
  path: "content"
};

// ../rules/score-decl/rule.ts
function scan2(xml) {
  const tags = [];
  const stack = [];
  let i = 0;
  const n = xml.length;
  while (i < n) {
    const lt = xml.indexOf("<", i);
    if (lt < 0)
      break;
    if (xml.startsWith("<!--", lt)) {
      const e = xml.indexOf("-->", lt + 4);
      if (e < 0)
        return null;
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<![CDATA[", lt)) {
      const e = xml.indexOf("]]>", lt + 9);
      if (e < 0)
        return null;
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<?", lt)) {
      const e = xml.indexOf("?>", lt + 2);
      if (e < 0)
        return null;
      i = e + 2;
      continue;
    }
    if (xml.startsWith("<!", lt)) {
      let j = lt + 2;
      let bracket = 0;
      for (;j < n; j++) {
        const c = xml[j];
        if (c === "[")
          bracket++;
        else if (c === "]")
          bracket--;
        else if (c === ">" && bracket <= 0)
          break;
      }
      if (j >= n)
        return null;
      i = j + 1;
      continue;
    }
    let j = lt + 1;
    let quote = "";
    for (;j < n; j++) {
      const c = xml[j];
      if (quote) {
        if (c === quote)
          quote = "";
      } else if (c === '"' || c === "'")
        quote = c;
      else if (c === ">")
        break;
    }
    if (j >= n)
      return null;
    const end = j + 1;
    const closing = xml[lt + 1] === "/";
    const nameStart = closing ? lt + 2 : lt + 1;
    const m = /^[^\s/>]+/.exec(xml.slice(nameStart, Math.min(end, nameStart + 200)));
    if (!m)
      return null;
    const qname = m[0];
    const local = qname.includes(":") ? qname.slice(qname.indexOf(":") + 1) : qname;
    if (closing) {
      const open = stack.pop();
      if (open === undefined || tags[open].qname !== qname)
        return null;
      tags.push({ kind: "end", qname, local, start: lt, end, depth: stack.length, parent: open });
    } else {
      const empty = xml[end - 2] === "/";
      const parent = stack.length ? stack[stack.length - 1] : -1;
      tags.push({ kind: empty ? "empty" : "start", qname, local, start: lt, end, depth: stack.length, parent });
      if (!empty)
        stack.push(tags.length - 1);
    }
    i = end;
  }
  return stack.length === 0 ? tags : null;
}
function attrsOf(xml, tag) {
  const text = xml.slice(tag.start, tag.end);
  const out = [];
  const re = /\s([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  for (let m = re.exec(text);m; m = re.exec(text)) {
    const value = m[2] ?? m[3] ?? "";
    const vEnd = tag.start + m.index + m[0].length - 1;
    out.push({ name: m[1], value, vStart: vEnd - value.length, vEnd });
  }
  return out;
}
var attr6 = (xml, tag, name) => attrsOf(xml, tag).find((a) => a.name === name);
var SCORE_TEMPLATES = new Set(["match_correct", "map_response", "map_response_point", "CC2_match", "CC2_match_basic", "CC2_map_response"]);
var templateName2 = (uri) => uri.trim().replace(/^.*\//, "").replace(/\.xml$/, "");
var FINITE_DOUBLE = /^\s*[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?\s*$/;
function splice2(xml, edits) {
  edits.sort((a, b) => b.at - a.at);
  let out = xml;
  for (const e of edits)
    out = out.slice(0, e.at) + e.text + out.slice(e.to);
  return out;
}
function textOf3(xml, tags, open) {
  const t = tags[open];
  if (t.kind === "empty")
    return "";
  const close = tags[open + 1];
  if (!close || close.kind !== "end" || close.parent !== open)
    return null;
  return xml.slice(t.end, close.start);
}
function closeOf(tags, open) {
  if (tags[open].kind === "empty")
    return open;
  for (let k = open + 1;k < tags.length; k++)
    if (tags[k].kind === "end" && tags[k].parent === open)
      return k;
  return open;
}
function leadOf(xml, at) {
  let k = at;
  while (k > 0 && /[ \t\r\n]/.test(xml[k - 1]))
    k--;
  const run = xml.slice(k, at);
  const nl = run.lastIndexOf(`
`);
  return nl < 0 ? run : run.slice(nl > 0 && run[nl - 1] === "\r" ? nl - 1 : nl);
}
var CREDIT_OUTCOMES = ["SCORE", "MAXSCORE"];
function apply17(xml) {
  const tags = scan2(xml);
  if (!tags)
    return null;
  const rootIx = tags.findIndex((t) => t.kind !== "end");
  if (rootIx < 0 || tags[rootIx].local !== "qti-assessment-item")
    return null;
  const root = tags[rootIx];
  const prefix = root.qname.includes(":") ? root.qname.slice(0, root.qname.indexOf(":") + 1) : "";
  const children = [];
  for (let k = rootIx + 1;k < tags.length; k++)
    if (tags[k].kind !== "end" && tags[k].parent === rootIx)
      children.push(k);
  const rps = children.filter((k) => tags[k].local === "qti-response-processing");
  if (rps.length !== 1)
    return null;
  const edits = [];
  const inserted = [];
  const declare = (id, card = "single", bt = "float") => inserted.push(`<${prefix}qti-outcome-declaration identifier="${id}" cardinality="${card}" base-type="${bt}"/>`);
  const place = () => placeDeclarations(xml, tags, children, root, inserted, edits);
  const rp = rps[0];
  const rpClose = closeOf(tags, rp);
  let rpHasChildElements = false;
  for (let k = rp + 1;k < rpClose; k++)
    if (tags[k].kind !== "end" && tags[k].parent === rp)
      rpHasChildElements = true;
  const template = attr6(xml, tags[rp], "template")?.value;
  const templateSetsScore = !rpHasChildElements && template !== undefined && SCORE_TEMPLATES.has(templateName2(template));
  let verdictFree = rpHasChildElements && template === undefined;
  for (let k = rp + 1;k < rpClose && verdictFree; k++)
    if (tags[k].kind !== "end" && (tags[k].local === "qti-and" || tags[k].local === "qti-or"))
      verdictFree = false;
  const fresh = new Map;
  for (const id of CREDIT_OUTCOMES) {
    const r = fix2(xml, tags, children, rp, rpClose, id, id === "SCORE" && templateSetsScore, id === "SCORE" && verdictFree);
    if (r === null)
      continue;
    edits.push(...r.edits);
    if (r.insert)
      declare(id);
    if (r.insert || r.edits.length > 0)
      fresh.set(id, ["single", "float"]);
  }
  for (const [id, card, bt] of otherOutcomes(xml, tags, children, rp, rpClose, fresh))
    declare(id, card, bt);
  place();
  if (edits.length === 0)
    return null;
  const out = splice2(xml, edits);
  return out === xml ? null : out;
}
function placeDeclarations(xml, tags, children, root, inserted, edits) {
  if (inserted.length === 0)
    return;
  const anchorOf = (local) => children.filter((k) => tags[k].local === local).at(-1);
  const anchor = anchorOf("qti-outcome-declaration") ?? anchorOf("qti-response-declaration") ?? anchorOf("qti-context-declaration");
  if (anchor !== undefined) {
    const at = tags[closeOf(tags, anchor)].end;
    const lead = leadOf(xml, tags[anchor].start);
    edits.push({ at, to: at, text: inserted.map((e) => lead + e).join("") });
  } else {
    const first = children[0];
    const lead = first === undefined ? "" : leadOf(xml, tags[first].start);
    edits.push({ at: root.end, to: root.end, text: inserted.map((e) => lead + e).join("") });
  }
}
function fix2(xml, tags, children, rp, rpClose, id, templateSets, unsetIsZero) {
  const named = (k) => attr6(xml, tags[k], "identifier")?.value === id;
  const decls = children.filter((k) => /^qti-(outcome|response|template|context)-declaration$/.test(tags[k].local) && named(k));
  if (decls.length > 1)
    return null;
  const decl = decls[0];
  if (decl !== undefined && tags[decl].local !== "qti-outcome-declaration")
    return null;
  const sets = [];
  let lookups = 0;
  let reads = 0;
  const typeOf = new Map;
  for (const k of children)
    if (/-declaration$/.test(tags[k].local))
      typeOf.set(attr6(xml, tags[k], "identifier")?.value ?? "", attr6(xml, tags[k], "base-type")?.value);
  for (let k = rp + 1;k < rpClose; k++) {
    const t = tags[k];
    if (t.kind === "end" || !named(k))
      continue;
    if (t.local === "qti-set-outcome-value")
      sets.push(k);
    else if (t.local === "qti-lookup-outcome-value")
      lookups++;
    else if (t.local === "qti-variable") {
      reads++;
      const parent = t.parent >= 0 ? tags[t.parent] : undefined;
      if (parent && /^qti-(match|member|contains|delete|index)$/.test(parent.local))
        return null;
      if (parent && parent.local === "qti-set-outcome-value" && typeOf.get(attr6(xml, parent, "identifier")?.value ?? "") === "integer")
        return null;
    }
  }
  if (lookups > 0)
    return null;
  if (sets.length === 0 && !templateSets && !(unsetIsZero && reads === 0))
    return null;
  const literals = [];
  for (const s of sets) {
    let expr = -1;
    for (let k = s + 1;k < rpClose; k++)
      if (tags[k].kind !== "end" && tags[k].parent === s) {
        expr = k;
        break;
      }
    if (expr < 0)
      return null;
    const local = tags[expr].local;
    if (local === "qti-multiple" || local === "qti-ordered" || local.startsWith("qti-record"))
      return null;
    if (local === "qti-base-value")
      literals.push(expr);
    else if (integerExpression(xml, tags, expr, typeOf))
      return null;
  }
  const numericLiteral = (k) => FINITE_DOUBLE.test(textOf3(xml, tags, k) ?? "x");
  for (const k of literals) {
    const b = attr6(xml, tags[k], "base-type")?.value;
    if (!((b === "float" || b === "integer" || b === "string") && numericLiteral(k)))
      return null;
  }
  const edits = [];
  let insert = false;
  if (decl === undefined)
    insert = true;
  else {
    const t = tags[decl];
    const card = attr6(xml, t, "cardinality");
    const bt = attr6(xml, t, "base-type");
    const close = closeOf(tags, decl);
    const own = [];
    for (let k = decl + 1;k < close; k++)
      if (tags[k].kind !== "end" && tags[k].local === "qti-value")
        own.push(k);
    const ownNumeric = own.every(numericLiteral);
    const added = [];
    if (card === undefined)
      added.push(' cardinality="single"');
    else if (card.value === "multiple" || card.value === "ordered") {
      if (reads > 0 || own.length > 1)
        return null;
      edits.push({ at: card.vStart, to: card.vEnd, text: "single" });
    } else if (card.value !== "single")
      return null;
    if (bt === undefined) {
      if (!ownNumeric)
        return null;
      added.push(' base-type="float"');
    } else if (bt.value === "integer")
      edits.push({ at: bt.vStart, to: bt.vEnd, text: "float" });
    else if (bt.value === "string") {
      if (reads > 0 || !ownNumeric || literals.length !== sets.length || !literals.every(numericLiteral))
        return null;
      edits.push({ at: bt.vStart, to: bt.vEnd, text: "float" });
    } else if (bt.value !== "float")
      return null;
    if (added.length > 0) {
      const at = t.end - (t.kind === "empty" ? 2 : 1);
      edits.push({ at, to: at, text: added.join("") });
    }
  }
  for (const k of literals) {
    const b = attr6(xml, tags[k], "base-type");
    if (b === undefined || b.value === "float")
      continue;
    if ((b.value === "integer" || b.value === "string") && numericLiteral(k))
      edits.push({ at: b.vStart, to: b.vEnd, text: "float" });
  }
  return edits.length > 0 || insert ? { edits, insert } : null;
}
function integerExpression(xml, tags, k, typeOf) {
  const t = tags[k];
  if (t.local === "qti-base-value")
    return attr6(xml, t, "base-type")?.value === "integer";
  if (t.local === "qti-variable")
    return typeOf.get(attr6(xml, t, "identifier")?.value ?? "") === "integer";
  if (/^qti-(integer-divide|integer-modulus|round|truncate|random-integer|number-correct|number-incorrect|number-presented|number-responded|number-selected)$/.test(t.local))
    return true;
  if (/^qti-(sum|product|subtract|min|max)$/.test(t.local)) {
    const kids = [];
    for (let j = k + 1;j < tags.length && !(tags[j].kind === "end" && tags[j].parent === k); j++)
      if (tags[j].kind !== "end" && tags[j].parent === k)
        kids.push(j);
    return kids.length > 0 && kids.every((j) => integerExpression(xml, tags, j, typeOf));
  }
  return false;
}
var BUILT_IN2 = new Set(["completionStatus", "numAttempts", "duration", "QTI_CONTEXT"]);
function otherOutcomes(xml, tags, children, rp, rpClose, fresh) {
  const declared = new Map;
  for (const k of children) {
    if (!/^qti-(outcome|response|template|context)-declaration$/.test(tags[k].local))
      continue;
    const id = attr6(xml, tags[k], "identifier")?.value;
    if (id === undefined)
      continue;
    const card = attr6(xml, tags[k], "cardinality")?.value, bt = attr6(xml, tags[k], "base-type")?.value;
    declared.set(id, declared.has(id) || card === undefined || bt === undefined ? null : [card, bt]);
  }
  for (const [id, type] of fresh)
    declared.set(id, type);
  const types = new Map;
  const looked = new Set;
  for (let k = rp + 1;k < rpClose; k++) {
    const t = tags[k];
    if (t.kind === "end")
      continue;
    const id = attr6(xml, t, "identifier")?.value;
    if (id === undefined || id === "SCORE" || id === "MAXSCORE" || BUILT_IN2.has(id) || declared.has(id))
      continue;
    if (t.local === "qti-lookup-outcome-value") {
      looked.add(id);
      continue;
    }
    if (t.local !== "qti-set-outcome-value")
      continue;
    let expr = -1;
    for (let e = k + 1;e < rpClose; e++)
      if (tags[e].kind !== "end" && tags[e].parent === k) {
        expr = e;
        break;
      }
    let type = null;
    if (expr >= 0 && tags[expr].local === "qti-base-value") {
      const bt = attr6(xml, tags[expr], "base-type")?.value;
      type = bt === undefined ? null : ["single", bt];
    } else if (expr >= 0 && tags[expr].local === "qti-variable") {
      type = declared.get(attr6(xml, tags[expr], "identifier")?.value ?? "") ?? null;
    }
    const prev = types.get(id);
    types.set(id, prev === undefined ? type : prev === null || type === null || prev[0] !== type[0] || prev[1] !== type[1] ? null : prev);
  }
  const out = [];
  for (const [id, type] of types) {
    if (type === null || looked.has(id) || type[0] === "record" || !/^[A-Za-z_][\w.-]*$/.test(id))
      continue;
    out.push([id, type[0], type[1]]);
  }
  return out;
}
var rule22 = {
  id: "score-decl",
  clause: "QTI 3.0.1 ASI §5.130.2 SetOutcomeValue (declared outcome, matching base-type and cardinality); AssessmentItem.Type sequence",
  apply: apply17
};

// ../rules/max-associations/xml.ts
var NAME7 = /[A-Za-z_:À-￿][-A-Za-z0-9_:.·À-￿]*/y;
var SPACE6 = /[ \t\r\n]*/y;
var decode6 = (raw) => {
  if (!raw.includes("&"))
    return raw;
  let bad = false;
  const out = raw.replace(/&(#x[0-9A-Fa-f]+|#[0-9]+|[A-Za-z][A-Za-z0-9]*);|&/g, (m, body) => {
    if (body === undefined) {
      bad = true;
      return m;
    }
    if (body[0] === "#") {
      const cp = body[1] === "x" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      if (!(cp >= 0 && cp <= 1114111)) {
        bad = true;
        return m;
      }
      return String.fromCodePoint(cp);
    }
    switch (body) {
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "amp":
        return "&";
      case "quot":
        return '"';
      case "apos":
        return "'";
      default:
        bad = true;
        return m;
    }
  });
  return bad ? undefined : out;
};
function parseXml5(xml) {
  let i = 0;
  const n = xml.length;
  let root;
  let cur;
  while (i < n) {
    const lt = xml.indexOf("<", i);
    const textEnd = lt === -1 ? n : lt;
    if (textEnd > i) {
      const raw = xml.slice(i, textEnd);
      if (cur) {
        const t = decode6(raw);
        if (t === undefined)
          return;
        cur.text += t;
      } else if (raw.trim() !== "")
        return;
    }
    if (lt === -1)
      break;
    i = lt;
    if (xml.startsWith("<!--", i)) {
      const e = xml.indexOf("-->", i + 4);
      if (e === -1)
        return;
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<![CDATA[", i)) {
      const e = xml.indexOf("]]>", i + 9);
      if (e === -1 || !cur)
        return;
      cur.text += xml.slice(i + 9, e);
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<?", i)) {
      const e = xml.indexOf("?>", i + 2);
      if (e === -1)
        return;
      i = e + 2;
      continue;
    }
    if (xml.startsWith("<!", i))
      return;
    if (xml[i + 1] === "/") {
      NAME7.lastIndex = i + 2;
      const m = NAME7.exec(xml);
      if (!m || !cur || m[0] !== cur.name)
        return;
      SPACE6.lastIndex = i + 2 + m[0].length;
      SPACE6.exec(xml);
      if (xml[SPACE6.lastIndex] !== ">")
        return;
      cur.closeStart = i;
      i = SPACE6.lastIndex + 1;
      cur.end = i;
      cur = cur.parent;
      continue;
    }
    NAME7.lastIndex = i + 1;
    const m = NAME7.exec(xml);
    if (!m)
      return;
    const name = m[0];
    let j = i + 1 + name.length;
    let attrsEnd = j;
    const attrs = [];
    let selfClosing = false;
    for (;; ) {
      SPACE6.lastIndex = j;
      SPACE6.exec(xml);
      const spaced = SPACE6.lastIndex > j;
      j = SPACE6.lastIndex;
      if (xml[j] === ">") {
        j += 1;
        break;
      }
      if (xml[j] === "/" && xml[j + 1] === ">") {
        j += 2;
        selfClosing = true;
        break;
      }
      if (!spaced)
        return;
      NAME7.lastIndex = j;
      const a = NAME7.exec(xml);
      if (!a)
        return;
      const aStart = j;
      j += a[0].length;
      SPACE6.lastIndex = j;
      SPACE6.exec(xml);
      j = SPACE6.lastIndex;
      if (xml[j] !== "=")
        return;
      SPACE6.lastIndex = j + 1;
      SPACE6.exec(xml);
      j = SPACE6.lastIndex;
      const q = xml[j];
      if (q !== '"' && q !== "'")
        return;
      const close = xml.indexOf(q, j + 1);
      if (close === -1)
        return;
      const rawValue = xml.slice(j + 1, close);
      if (rawValue.includes("<"))
        return;
      const value = decode6(rawValue);
      if (value === undefined)
        return;
      if (attrs.some((x) => x.name === a[0]))
        return;
      attrs.push({ name: a[0], value: value.replace(/[\t\r\n]/g, " "), start: aStart, valueStart: j + 1, valueEnd: close });
      j = close + 1;
      attrsEnd = j;
    }
    const colon = name.indexOf(":");
    const el = { name, local: colon === -1 ? name : name.slice(colon + 1), attrs, children: [], start: i, attrsEnd, end: -1, contentStart: j, closeStart: -1, text: "", parent: cur };
    if (cur)
      cur.children.push(el);
    else if (root)
      return;
    else
      root = el;
    if (!selfClosing)
      cur = el;
    else {
      el.end = j;
      el.closeStart = j;
    }
    i = j;
  }
  return cur === undefined ? root : undefined;
}
var attr7 = (el, name) => el.attrs.find((a) => a.name === name)?.value;
function* descendants5(el) {
  for (const c of el.children) {
    yield c;
    yield* descendants5(c);
  }
}

// ../rules/max-associations/rule.ts
var ASSOC = new Set(["qti-gap-match-interaction", "qti-match-interaction", "qti-associate-interaction", "qti-graphic-gap-match-interaction", "qti-graphic-associate-interaction"]);
var CHOICES2 = { "qti-choice-interaction": "qti-simple-choice", "qti-hottext-interaction": "qti-hottext", "qti-hotspot-interaction": "qti-hotspot-choice" };
var COUNT = /^[ \t\r\n]*\+?([0-9]+)[ \t\r\n]*$/;
var count = (v) => {
  const m = v === undefined ? null : COUNT.exec(v);
  return m ? Number(m[1]) : undefined;
};
var own = (el, local) => [...descendants5(el)].filter((c) => c.local === local);
var pairsOf = (key) => key.map((v) => v.trim().split(/[ \t\r\n]+/)).filter((p) => p.length === 2).map((p) => [p[0], p[1]]);
var setCount = (el, name, n, edits) => {
  const a = el.attrs.find((x) => x.name === name);
  if (a)
    edits.push({ at: a.valueStart, end: a.valueEnd, text: String(n) });
  else
    edits.push({ at: el.attrsEnd, end: el.attrsEnd, text: ` ${name}="${n}"` });
};
var short = (el, name, need) => {
  const v = attr7(el, name);
  if (v === undefined)
    return need > 1;
  const n = count(v);
  return n !== undefined && n > 0 && n < need;
};
function interactionEdits(el, key, edits) {
  const keyN = key.length;
  const choiceOf = CHOICES2[el.local];
  if (choiceOf !== undefined) {
    const s = own(el, choiceOf).length;
    const most = Math.max(s, keyN, count(attr7(el, "min-choices")) ?? 0);
    if (attr7(el, "max-choices") === undefined ? s > 1 && most > 1 : short(el, "max-choices", keyN))
      setCount(el, "max-choices", most, edits);
    return;
  }
  if (!ASSOC.has(el.local))
    return;
  const pairs = pairsOf(key);
  let s = 0;
  const partners = [];
  const uses = (id, side) => id === undefined ? 0 : pairs.filter((p) => side === 2 ? p[0] === id || p[1] === id : p[side] === id).length;
  switch (el.local) {
    case "qti-gap-match-interaction": {
      const gaps = own(el, "qti-gap").length;
      s = gaps;
      for (const c of [...own(el, "qti-gap-text"), ...own(el, "qti-gap-img")].sort((a, b) => a.start - b.start))
        partners.push([c, gaps, uses(attr7(c, "identifier"), 0)]);
      break;
    }
    case "qti-graphic-gap-match-interaction": {
      const gc = [...own(el, "qti-gap-text"), ...own(el, "qti-gap-img")];
      const hs = own(el, "qti-associable-hotspot");
      s = gc.length * hs.length;
      for (const c of gc)
        partners.push([c, hs.length, uses(attr7(c, "identifier"), 0)]);
      for (const h of hs)
        partners.push([h, gc.length, uses(attr7(h, "identifier"), 1)]);
      break;
    }
    case "qti-match-interaction": {
      const sets = el.children.filter((c) => c.local === "qti-simple-match-set").map((m) => m.children.filter((c) => c.local === "qti-simple-associable-choice"));
      const [a = [], b = []] = sets;
      s = a.length * b.length;
      for (const c of a)
        partners.push([c, b.length, uses(attr7(c, "identifier"), 0)]);
      for (const c of b)
        partners.push([c, a.length, uses(attr7(c, "identifier"), 1)]);
      break;
    }
    default: {
      const cs = own(el, el.local === "qti-associate-interaction" ? "qti-simple-associable-choice" : "qti-associable-hotspot");
      s = cs.length * (cs.length - 1) / 2;
      for (const c of cs)
        partners.push([c, cs.length - 1, uses(attr7(c, "identifier"), 2)]);
    }
  }
  const most = Math.max(s, keyN, count(attr7(el, "min-associations")) ?? 0);
  if (attr7(el, "max-associations") === undefined ? most > 1 : short(el, "max-associations", keyN))
    setCount(el, "max-associations", most, edits);
  for (const [c, p, u] of partners) {
    const v = count(attr7(c, "match-max"));
    if (v !== undefined && v > 0 && v < u)
      setCount(c, "match-max", Math.max(p, u, count(attr7(c, "match-min")) ?? 0), edits);
  }
}
function apply18(xml) {
  if (!/max-associations|-interaction/.test(xml))
    return null;
  const root = parseXml5(xml);
  if (!root)
    return null;
  const decl = new Map;
  const interactions = [];
  for (const e of descendants5(root)) {
    if (e.local === "qti-response-declaration") {
      const id = attr7(e, "identifier");
      if (id === undefined || decl.has(id))
        continue;
      const cr = e.children.find((c) => c.local === "qti-correct-response");
      decl.set(id, { card: (attr7(e, "cardinality") ?? "").trim(), key: cr ? cr.children.filter((c) => c.local === "qti-value").map((v) => v.text) : [] });
    } else if (ASSOC.has(e.local) || CHOICES2[e.local] !== undefined)
      interactions.push(e);
  }
  const edits = [];
  for (const el of interactions) {
    const d = decl.get(attr7(el, "response-identifier") ?? "");
    if (!d || d.card !== "multiple" && d.card !== "ordered")
      continue;
    interactionEdits(el, d.key, edits);
  }
  if (!edits.length)
    return null;
  edits.sort((a, b) => b.at - a.at);
  let out = xml;
  for (const e of edits)
    out = out.slice(0, e.at) + e.text + out.slice(e.end);
  return out;
}
var rule23 = {
  id: "max-associations",
  clause: "QTI 3.0.1 ASI XSD max-associations/max-choices default 1 (IM 5.8.2, 5.57.3, 5.59.2, 5.60.2, 5.89.2, 5.30.2, 5.66.2, 5.68.1), match-max (5.7.8)",
  apply: apply18,
  path: "content"
};

// ../rules/grader-points/rule.ts
var GRADERS = new Set(["com.alpha-1edtech.ExternalApiScore", "com.alpha-1edtech.FRQGraderScore"]);
var num = (s) => {
  if (s === undefined || s.trim() === "")
    return;
  const v = Number(s.trim());
  return Number.isFinite(v) && v > 0 ? v : undefined;
};
var kids3 = (el, local) => el.children.filter((c) => c.local === local);
var outcome = (root, id) => kids3(root, "qti-outcome-declaration").filter((d) => attr(d, "identifier") === id);
var defaultOf = (d) => {
  const dv = kids3(d, "qti-default-value")[0];
  const vs = dv ? kids3(dv, "qti-value") : [];
  return vs.length === 1 ? num(vs[0].text) : undefined;
};
var spell2 = (n) => String(n);
var scalingRule = (n, s) => `<qti-set-outcome-value identifier="SCORE"><qti-divide><qti-product><qti-variable identifier="SCORE"/><qti-base-value base-type="float">${spell2(n)}</qti-base-value></qti-product><qti-base-value base-type="float">${spell2(s)}</qti-base-value></qti-divide></qti-set-outcome-value>`;
function analyze2(xml) {
  if (!xml.includes("ExternalApiScore") && !xml.includes("FRQGraderScore"))
    return { kind: "outside", why: "no outside grader" };
  const root = parseXml(xml);
  if (!root || root.local !== "qti-assessment-item")
    return { kind: "outside", why: "not a readable item" };
  const all = [...descendants(root)];
  const graders = all.filter((e) => e.local === "qti-custom-operator" && GRADERS.has(attr(e, "class") ?? ""));
  if (graders.length === 0)
    return { kind: "outside", why: "no outside grader" };
  const scores = outcome(root, "SCORE");
  if (scores.length !== 1)
    return { kind: "outside", why: "SCORE not declared once" };
  const score = scores[0];
  if ((attr(score, "cardinality") ?? "single") !== "single" || !["float", "integer"].includes(attr(score, "base-type") ?? ""))
    return { kind: "outside", why: "SCORE not a single number" };
  const programs = kids3(root, "qti-response-processing");
  if (programs.length !== 1)
    return { kind: "outside", why: "not exactly one response processing" };
  const program = programs[0];
  const records = new Set;
  for (const g of graders) {
    const p = g.parent;
    if (p?.local !== "qti-set-outcome-value" || p.children.length !== 1)
      return { kind: "outside", why: "an outside grader not assigned by qti-set-outcome-value" };
    const target = attr(p, "identifier") ?? "";
    if (target === "SCORE")
      continue;
    const decl = outcome(root, target);
    if (decl.length !== 1 || attr(decl[0], "cardinality") !== "record")
      return { kind: "outside", why: "an outside grader assigned to a non-record outcome other than SCORE" };
    records.add(target);
  }
  const nm0 = num(attr(score, "normal-maximum")), mx0 = (() => {
    const m = outcome(root, "MAXSCORE");
    return m.length === 1 ? defaultOf(m[0]) : undefined;
  })();
  const n0 = nm0 ?? mx0, scale0 = graderScale(graders[0]) ?? 0;
  const edits = [];
  const why = [];
  const fieldReads = new Set;
  for (const v of all) {
    if (v.local !== "qti-variable" || !records.has(attr(v, "identifier") ?? ""))
      continue;
    const f = attr(v, "field");
    if (f === undefined)
      continue;
    if (v.children.length !== 0 || v.end === undefined)
      return { kind: "outside", why: "a field read with content" };
    const target = v.parent?.local === "qti-set-outcome-value" && v.parent.children.length === 1 ? attr(v.parent, "identifier") : undefined;
    const targetDecl = target === undefined ? [] : outcome(root, target);
    if (targetDecl.length !== 1 || (attr(targetDecl[0], "cardinality") ?? "single") !== "single")
      continue;
    const toScore = target === "SCORE";
    if (toScore && f !== "SCORE" && f.toLowerCase() !== "score")
      return { kind: "outside", why: `SCORE read from the record's field ${f}` };
    const field = toScore ? "SCORE" : f;
    edits.push({ at: v.start, end: v.end, text: `<qti-field-value field-identifier="${field.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")}"><qti-variable identifier="${attr(v, "identifier")}"/></qti-field-value>` });
    fieldReads.add(v);
    if (!why.includes("field-attribute"))
      why.push("field-attribute");
  }
  const scoreSets = all.filter((e) => e.local === "qti-set-outcome-value" && attr(e, "identifier") === "SCORE");
  const lastRule = program.children.at(-1);
  for (const sv of scoreSets) {
    if (sv === lastRule && n0 !== undefined && xml.slice(sv.start, sv.end) === scalingRule(n0, scale0))
      continue;
    const only = sv.children.length === 1 ? sv.children[0] : undefined;
    if (only?.local === "qti-custom-operator" && GRADERS.has(attr(only, "class") ?? ""))
      continue;
    if (only?.local === "qti-base-value" && Number(only.text.trim()) === 0 && only.text.trim() !== "")
      continue;
    if (only && fieldReads.has(only))
      continue;
    const v = only?.local === "qti-field-value" && only.children.length === 1 ? only.children[0] : undefined;
    if (!only || !v || v.local !== "qti-variable" || !records.has(attr(v, "identifier") ?? "")) {
      if (sv.end > program.end || sv.start < program.start)
        continue;
      return { kind: "outside", why: "SCORE also set from something other than the grader" };
    }
    const f = only.attrs.find((x) => x.name === "field-identifier");
    if (!f)
      return { kind: "outside", why: "field-value without field-identifier" };
    if (f.value !== "SCORE") {
      if (f.value.toLowerCase() !== "score")
        return { kind: "outside", why: `SCORE read from the record's field ${f.value}` };
      edits.push({ at: f.valueStart, end: f.valueEnd, text: "SCORE" });
      why.push("score-field");
    }
  }
  if (records.size > 0 && !scoreSets.some((sv) => sv.children[0]?.local === "qti-field-value" || fieldReads.has(sv.children[0])))
    return { kind: "outside", why: "a record grader whose score SCORE never reads" };
  const scales = new Set(graders.map(graderScale));
  if (scales.size !== 1)
    return { kind: "outside", why: "outside graders on different scales" };
  const scale = [...scales][0];
  const nm = num(attr(score, "normal-maximum"));
  const maxDecls = outcome(root, "MAXSCORE");
  const mx = maxDecls.length === 1 ? defaultOf(maxDecls[0]) : undefined;
  if (nm !== undefined && mx !== undefined && nm !== mx)
    return { kind: "outside", why: "MAXSCORE and normal-maximum disagree" };
  const n = nm ?? mx;
  if (n !== undefined && n !== scale) {
    if (all.some((e) => e.local === "qti-exit-response"))
      return { kind: "outside", why: "qti-exit-response in the program" };
    const last = program.children.at(-1);
    if (!(last && xml.slice(last.start, last.end) === scalingRule(n, scale))) {
      const insertAt = xml.lastIndexOf("</", program.end - 1);
      if (insertAt < program.start)
        return { kind: "outside", why: "self-closing program" };
      edits.push({ at: insertAt, end: insertAt, text: scalingRule(n, scale) });
      why.push("scale");
      if (nm === undefined) {
        const written = score.attrs.find((x) => x.name === "normal-maximum");
        edits.push(written ? { at: written.valueStart, end: written.valueEnd, text: spell2(n) } : { at: score.attrsEnd, end: score.attrsEnd, text: ` normal-maximum="${spell2(n)}"` });
        why.push("normal-maximum");
      }
    }
  }
  if (edits.length === 0)
    return n !== undefined && n === scale ? { kind: "outside", why: "full marks equal the grader's scale" } : n === undefined ? { kind: "outside", why: "no full marks declared (full-marks declares the scale)" } : { kind: "done" };
  return { kind: "fix", edits, n, scale, why };
}
function apply19(xml) {
  const a = analyze2(xml);
  if (a.kind !== "fix")
    return null;
  let out = xml;
  for (const e of [...a.edits].sort((x, y) => y.at - x.at))
    out = out.slice(0, e.at) + e.text + out.slice(e.end);
  return out;
}
var rule24 = {
  id: "grader-points",
  clause: "QTI 3.0.1 ASI OutcomeDeclaration normal-maximum (full marks in SCORE's unit); qti-product / qti-divide (IM 6.9)",
  apply: apply19,
  path: "content"
};

// ../rules/outside-grader-mastery/rule.ts
var GRADERS2 = new Set(["com.alpha-1edtech.ExternalApiScore", "com.alpha-1edtech.FRQGraderScore"]);
var UNEDITED = new Set(["full marks equal the grader's scale", "no full marks declared (full-marks declares the scale)"]);
var positive = (s) => {
  if (s === undefined || s.trim() === "")
    return;
  const v = Number(s.trim());
  return Number.isFinite(v) && v > 0 ? v : undefined;
};
var threshold = (scale) => scale === 100 ? 70 : 0.7;
var masteryIn = (n, scale) => n === scale ? threshold(scale) : threshold(scale) * n / scale;
function apply20(xml) {
  if (!xml.includes("ExternalApiScore") && !xml.includes("FRQGraderScore"))
    return null;
  const verdictIsScore = analyze2(xml);
  if (!(verdictIsScore.kind === "done" || verdictIsScore.kind === "outside" && UNEDITED.has(verdictIsScore.why)))
    return null;
  const root = parseXml(xml);
  if (!root)
    return null;
  const all = [...descendants(root)];
  const graders = all.filter((e) => e.local === "qti-custom-operator" && GRADERS2.has(attr(e, "class") ?? ""));
  const scales = new Set(graders.map(graderScale));
  if (graders.length === 0)
    return null;
  const scale = [...scales][0];
  if (scale === undefined)
    return null;
  const scores = root.children.filter((c) => c.local === "qti-outcome-declaration" && attr(c, "identifier") === "SCORE");
  const score = scores.length === 1 ? scores[0] : undefined;
  if (score === undefined || attr(score, "mastery-value") !== undefined)
    return null;
  const n = positive(attr(score, "normal-maximum")) ?? scale;
  return xml.slice(0, score.attrsEnd) + ` mastery-value="${String(masteryIn(n, scale))}"` + xml.slice(score.attrsEnd);
}
var rule25 = {
  id: "outside-grader-mastery",
  clause: "QTI 3.0.1 ASI OutcomeDeclaration mastery-value (the threshold of mastery, in SCORE's unit)",
  apply: apply20,
  path: "content"
};

// ../rules/match-value-list/rule.ts
var xmlTrim = (s) => s.replace(/^[ \t\r\n]+|[ \t\r\n]+$/g, "");
var COUNT2 = /^[0-9]+$/;
var POSITIVE = /^[+]?[0-9]*\.?[0-9]+$/;
var BRANCH2 = new Set(["qti-response-if", "qti-response-else-if"]);
var HIDING = /^qti-(template|feedback)(-|$)/;
var credits = (branch) => {
  const sets = branch.children.filter((c) => c.local === "qti-set-outcome-value" && attr(c, "identifier") === "SCORE");
  return sets.length > 0 && sets.every((c) => {
    const v = c.children[0];
    if (c.children.length !== 1 || v.local !== "qti-base-value" || v.children.length !== 0)
      return false;
    const t = xmlTrim(v.text);
    return POSITIVE.test(t) && +t > 0;
  });
};
function apply21(xml) {
  if (!xml.includes("qti-or"))
    return null;
  const root = parseXml(xml);
  if (!root || root.local !== "qti-assessment-item")
    return null;
  const all = [...descendants(root)];
  const posts = (r, key) => {
    const b = all.filter((el) => attr(el, "response-identifier") === r);
    if (b.length !== 1 || b[0].local !== "qti-choice-interaction")
      return false;
    const ci = b[0];
    let body = false;
    for (let up = ci.parent;up; up = up.parent) {
      if (HIDING.test(up.local))
        return false;
      if (up.local === "qti-item-body" && up.parent === root)
        body = true;
    }
    if (!body)
      return false;
    const max = attr(ci, "max-choices") ?? "1", min = attr(ci, "min-choices") ?? "0";
    if (!COUNT2.test(max) || !COUNT2.test(min))
      return false;
    if (+max !== 0 && +max < key.length || +min > key.length)
      return false;
    const offered = new Set(ci.children.filter((c) => c.local === "qti-simple-choice" && attr(c, "template-identifier") === undefined && attr(c, "show-hide") === undefined).map((c) => attr(c, "identifier")));
    return key.every((k) => offered.has(k));
  };
  const keyOf = (r) => {
    const ds = root.children.filter((d) => d.local === "qti-response-declaration" && attr(d, "identifier") === r);
    if (ds.length !== 1)
      return;
    const d = ds[0];
    if (attr(d, "cardinality") !== "multiple" || attr(d, "base-type") !== "identifier")
      return;
    const cr = d.children.find((c) => c.local === "qti-correct-response");
    const key = cr?.children.filter((v) => v.local === "qti-value").map((v) => xmlTrim(v.text));
    return key && key.length > 0 && new Set(key).size === key.length ? key : undefined;
  };
  const edits = [];
  for (const el of all) {
    if (el.local !== "qti-or" || el.attrs.length > 0)
      continue;
    const m = el.parent;
    if (!m || m.local !== "qti-match" || m.children.length !== 2)
      continue;
    if (!m.parent || !BRANCH2.has(m.parent.local) || m.parent.children[0] !== m || !credits(m.parent))
      continue;
    const v = m.children.find((c) => c !== el);
    if (v.local !== "qti-variable")
      continue;
    const r = attr(v, "identifier") ?? "";
    const key = keyOf(r);
    if (!key || !posts(r, key))
      continue;
    if (!el.children.every((c) => c.local === "qti-base-value" && attr(c, "base-type") === "identifier" && c.children.length === 0))
      continue;
    const vals = new Set(el.children.map((c) => xmlTrim(c.text)));
    if (vals.size !== el.children.length || vals.size !== key.length || !key.every((k) => vals.has(k)))
      continue;
    const name = el.name.slice(0, el.name.length - el.local.length) + "qti-multiple";
    const close = xml.lastIndexOf(`</${el.name}`, el.end);
    if (close < el.start)
      continue;
    edits.push([el.start + 1, el.start + 1 + el.name.length, name], [close + 2, close + 2 + el.name.length, name]);
  }
  if (edits.length === 0 || edits.length / 2 !== all.filter((el) => el.local === "qti-or" || el.local === "qti-and").length)
    return null;
  let out = "", from = 0;
  for (const [s, e, t] of edits) {
    out += xml.slice(from, s) + t;
    from = e;
  }
  return out + xml.slice(from);
}
var rule26 = {
  id: "match-value-list",
  clause: "QTI 3.0.1 IM 6.9.21 match (operands of one base type and cardinality) and 6.9.27 multiple; XSD qti-or takes logic operands",
  apply: apply21,
  path: "content"
};
// ../rules/ggm-image/xml.ts
var NAME8 = /[A-Za-z_:À-￿][-A-Za-z0-9_:.·À-￿]*/y;
var SPACE7 = /[ \t\r\n]*/y;
var decode7 = (raw) => {
  if (!raw.includes("&"))
    return raw;
  let bad = false;
  const out = raw.replace(/&(#x[0-9A-Fa-f]+|#[0-9]+|[A-Za-z][A-Za-z0-9]*);|&/g, (m, body) => {
    if (body === undefined) {
      bad = true;
      return m;
    }
    if (body[0] === "#") {
      const cp = body[1] === "x" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      if (!(cp >= 0 && cp <= 1114111)) {
        bad = true;
        return m;
      }
      return String.fromCodePoint(cp);
    }
    switch (body) {
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "amp":
        return "&";
      case "quot":
        return '"';
      case "apos":
        return "'";
      default:
        bad = true;
        return m;
    }
  });
  return bad ? undefined : out;
};
function parseXml6(xml) {
  let i = 0;
  const n = xml.length;
  let root;
  let cur;
  while (i < n) {
    const lt = xml.indexOf("<", i);
    const textEnd = lt === -1 ? n : lt;
    if (textEnd > i) {
      const raw = xml.slice(i, textEnd);
      if (cur) {
        const t = decode7(raw);
        if (t === undefined)
          return;
        cur.text += t;
      } else if (raw.trim() !== "")
        return;
    }
    if (lt === -1)
      break;
    i = lt;
    if (xml.startsWith("<!--", i)) {
      const e = xml.indexOf("-->", i + 4);
      if (e === -1)
        return;
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<![CDATA[", i)) {
      const e = xml.indexOf("]]>", i + 9);
      if (e === -1 || !cur)
        return;
      cur.text += xml.slice(i + 9, e);
      i = e + 3;
      continue;
    }
    if (xml.startsWith("<?", i)) {
      const e = xml.indexOf("?>", i + 2);
      if (e === -1)
        return;
      i = e + 2;
      continue;
    }
    if (xml.startsWith("<!", i))
      return;
    if (xml[i + 1] === "/") {
      NAME8.lastIndex = i + 2;
      const m = NAME8.exec(xml);
      if (!m || !cur || m[0] !== cur.name)
        return;
      SPACE7.lastIndex = i + 2 + m[0].length;
      SPACE7.exec(xml);
      if (xml[SPACE7.lastIndex] !== ">")
        return;
      cur.closeStart = i;
      i = SPACE7.lastIndex + 1;
      cur.end = i;
      cur = cur.parent;
      continue;
    }
    NAME8.lastIndex = i + 1;
    const m = NAME8.exec(xml);
    if (!m)
      return;
    const name = m[0];
    let j = i + 1 + name.length;
    let attrsEnd = j;
    const attrs = [];
    let selfClosing = false;
    for (;; ) {
      SPACE7.lastIndex = j;
      SPACE7.exec(xml);
      const spaced = SPACE7.lastIndex > j;
      j = SPACE7.lastIndex;
      if (xml[j] === ">") {
        j += 1;
        break;
      }
      if (xml[j] === "/" && xml[j + 1] === ">") {
        j += 2;
        selfClosing = true;
        break;
      }
      if (!spaced)
        return;
      NAME8.lastIndex = j;
      const a = NAME8.exec(xml);
      if (!a)
        return;
      const aStart = j;
      j += a[0].length;
      SPACE7.lastIndex = j;
      SPACE7.exec(xml);
      j = SPACE7.lastIndex;
      if (xml[j] !== "=")
        return;
      SPACE7.lastIndex = j + 1;
      SPACE7.exec(xml);
      j = SPACE7.lastIndex;
      const q = xml[j];
      if (q !== '"' && q !== "'")
        return;
      const close = xml.indexOf(q, j + 1);
      if (close === -1)
        return;
      const rawValue = xml.slice(j + 1, close);
      if (rawValue.includes("<"))
        return;
      const value = decode7(rawValue);
      if (value === undefined)
        return;
      if (attrs.some((x) => x.name === a[0]))
        return;
      attrs.push({ name: a[0], value: value.replace(/[\t\r\n]/g, " "), start: aStart, valueStart: j + 1, valueEnd: close });
      j = close + 1;
      attrsEnd = j;
    }
    const colon = name.indexOf(":");
    const el = { name, local: colon === -1 ? name : name.slice(colon + 1), attrs, children: [], start: i, attrsEnd, end: -1, contentStart: j, closeStart: -1, text: "", parent: cur };
    if (cur)
      cur.children.push(el);
    else if (root)
      return;
    else
      root = el;
    if (!selfClosing)
      cur = el;
    else {
      el.end = j;
      el.closeStart = j;
    }
    i = j;
  }
  return cur === undefined ? root : undefined;
}
var attr8 = (el, name) => el.attrs.find((a) => a.name === name)?.value;
function* descendants6(el) {
  for (const c of el.children) {
    yield c;
    yield* descendants6(c);
  }
}

// ../rules/ggm-image/rule.ts
var CHOICE_KINDS = new Map([["qti-gap-text", ["text"]], ["qti-gap-img", ["image"]], ["qti-associable-hotspot", ["hotspot"]]]);
var repeatsAChoice = (g) => {
  const seen = new Set;
  for (const e of descendants6(g)) {
    const kinds = CHOICE_KINDS.get(e.local);
    if (kinds === undefined)
      continue;
    const id = (attr8(e, "identifier") ?? "").trim().split(/\s+/).join(" ");
    for (const k of kinds) {
      if (seen.has(`${k} ${id}`))
        return true;
      seen.add(`${k} ${id}`);
    }
  }
  return false;
};
var GIF = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
var COUNT3 = /^\s*\+?([0-9]+)\s*$/;
var esc = (v) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
function apply22(xml) {
  if (!xml.includes("graphic-gap-match-interaction"))
    return null;
  const root = parseXml6(xml);
  if (!root)
    return null;
  const keys = new Map;
  const all = [...descendants6(root)];
  for (const e of all)
    if (e.local === "qti-response-declaration") {
      const id = attr8(e, "identifier");
      if (id === undefined || keys.has(id))
        continue;
      const cr = e.children.find((c) => c.local === "qti-correct-response");
      keys.set(id, cr ? cr.children.filter((c) => c.local === "qti-value").map((v) => v.text.trim()) : []);
    }
  const edits = [];
  const replacements = [];
  for (const g of all.filter((e) => e.local === "qti-graphic-gap-match-interaction")) {
    const p = g.name.slice(0, g.name.length - g.local.length);
    const kids = g.children;
    const writtenChoice = kids.some((c) => c.local === "qti-gap-text" || c.local === "qti-gap-img");
    const qtiObjects = kids.filter((c) => c.local === "qti-object");
    if (qtiObjects.length > 0 && (!writtenChoice || repeatsAChoice(g)))
      continue;
    for (const o of qtiObjects) {
      replacements.push({ start: o.start + 1, end: o.start + 1 + o.name.length, text: `${p}object` });
      if (o.closeStart !== o.end)
        replacements.push({ start: o.closeStart + 2, end: o.closeStart + 2 + o.name.length, text: `${p}object` });
    }
    const hasImage = kids.some((c) => c.local === "img" || c.local === "picture" || c.local === "object" || c.local === "qti-object");
    const hasChoice = kids.some((c) => c.local === "qti-gap-text" || c.local === "qti-gap-img");
    if (hasImage && hasChoice)
      continue;
    const pairs = new Map;
    for (const v of keys.get(attr8(g, "response-identifier") ?? "") ?? []) {
      const s = v.split(/\s+/)[0];
      if (s !== "")
        pairs.set(s, (pairs.get(s) ?? 0) + 1);
    }
    const sources = [...pairs.keys()];
    if (!hasChoice && sources.length === 0)
      continue;
    const prompt = kids.find((c) => c.local === "qti-prompt");
    const at = prompt && kids[0] === prompt ? prompt.end : g.contentStart;
    let text = "";
    if (!hasImage) {
      const w = COUNT3.exec(attr8(g, "data-layout-width") ?? ""), h = COUNT3.exec(attr8(g, "data-layout-height") ?? "");
      text += `<${p}img src="${GIF}" alt=""${w && h ? ` width="${w[1]}" height="${h[1]}"` : ""}/>`;
    }
    if (!hasChoice)
      text += sources.map((s) => `<${p}qti-gap-text identifier="${esc(s)}" match-max="${pairs.get(s)}">${esc(s)}</${p}qti-gap-text>`).join("");
    if (!hasImage)
      edits.push({ at, text });
    else {
      const img = kids.find((c) => c.local === "img" || c.local === "picture" || c.local === "object" || c.local === "qti-object");
      edits.push({ at: img.end, text });
    }
  }
  if (!edits.length && !replacements.length)
    return null;
  let out = xml;
  const spans = [...edits.map((e) => ({ start: e.at, end: e.at, text: e.text })), ...replacements];
  for (const e of spans.sort((a, b) => b.start - a.start || b.end - a.end))
    out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return out;
}
var rule27 = {
  id: "ggm-image",
  clause: "QTI 3.0.1 ASI XSD GraphicGapMatchInteractionDType (image 1, gap choice 1+), IM 5.60.7",
  apply: apply22,
  path: "shim"
};

// codemod.ts
var asRule = (id, m) => m.rule ?? { id, clause: "", apply: m.apply };
var RULES2 = [
  asRule("entities", exports_rule),
  asRule("qti2-attribute-names", exports_rule2),
  asRule("identifiers", exports_rule3),
  asRule("template-url", exports_rule4),
  asRule("integer-lexical", exports_rule5),
  asRule("condition-and", exports_rule6),
  asRule("math-equal", exports_rule7),
  asRule("body-close", exports_rule8),
  asRule("rp-placement", exports_rule9),
  asRule("dup-choice-within", exports_rule10),
  asRule("rp-declare", exports_rule11),
  asRule("score-from-verdict", exports_rule13),
  asRule("part-read", exports_rule14),
  asRule("null-not-correct", exports_rule15),
  asRule("map-no-mapping", exports_rule16),
  asRule("text-entry-single", exports_rule17),
  asRule("multi-correct-single", exports_rule18),
  asRule("string-numeric", exports_rule19),
  asRule("empty-default", exports_rule20),
  asRule("case-sensitive-explicit", exports_rule21),
  asRule("score-decl", exports_rule22),
  asRule("max-associations", exports_rule23),
  asRule("grader-points", exports_rule24),
  asRule("outside-grader-mastery", exports_rule25),
  asRule("match-value-list", exports_rule26),
  asRule("multi-correct-outside", exports_rule27),
  asRule("ggm-image", exports_rule28),
  asRule("full-marks", exports_rule12)
];
var MISSING = [];
var pathOf = (r) => r.path ?? (r.id === "full-marks" ? "shim" : "content");
var run2 = (rules, xml) => {
  let cur = xml;
  const fired = [];
  for (const r of rules) {
    const o = r.apply(cur);
    if (o === null)
      continue;
    if (o === cur)
      throw new Error(`rule ${r.id} returned its input`);
    cur = o;
    fired.push(r.id);
  }
  return fired.length ? { xml: cur, fired } : null;
};
var CONTENT = RULES2.filter((r) => pathOf(r) === "content");
var SHIMS = RULES2.filter((r) => pathOf(r) === "shim");
var codemodContent = (xml) => run2(CONTENT, xml);
var codemodTimeBack = (xml) => run2([...CONTENT, ...SHIMS], xml);
export {
  MISSING,
  RULES2 as RULES,
  codemodContent,
  codemodTimeBack,
  feedbackOnlyMappings
};
