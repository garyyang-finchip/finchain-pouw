// A strict reading of JSON text for the inputs this client judges (a delivered result, an economic
// record): RFC 8259 syntax, and the conditions RFC 8785 puts on a text that is to have one
// canonical form - no member name twice in one object, every string well-formed Unicode (no lone
// surrogate, escaped or not), every number one a double holds (finite). JSON.parse keeps the last
// of two members of one name, reads 1e400 as Infinity and accepts a lone surrogate; a text that
// passes those by is not one value, and here it is refused with the place of the fault (V026-06).
"use strict";

class JsonFault extends Error {
  constructor(message, offset) { super(`${message} at offset ${offset}`); this.offset = offset; }
}

/// Parse `text` strictly. Returns the value; throws JsonFault with the offset of the fault.
function parseStrict(text) {
  if (typeof text !== "string") throw new JsonFault("not a text", 0);
  let i = 0;
  const fault = (why) => { throw new JsonFault(why, i); };
  const ws = () => { while (i < text.length && (text[i] === " " || text[i] === "\t" || text[i] === "\n" || text[i] === "\r")) i++; };
  const expect = (ch) => { if (text[i] !== ch) fault(`expected ${JSON.stringify(ch)}`); i++; };

  function string() {
    expect("\"");
    let out = "";
    for (;;) {
      if (i >= text.length) fault("an unterminated string");
      const c = text[i];
      const code = text.charCodeAt(i);
      if (c === "\"") { i++; break; }
      if (code < 0x20) fault("a control character in a string");
      if (c === "\\") {
        i++;
        const e = text[i];
        const simple = { "\"": "\"", "\\": "\\", "/": "/", b: "\b", f: "\f", n: "\n", r: "\r", t: "\t" };
        if (e in simple) { out += simple[e]; i++; continue; }
        if (e !== "u") fault("an escape that is not one of JSON's");
        const hex = text.slice(i + 1, i + 5);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) fault("a \\u escape without four hexadecimal digits");
        let unit = parseInt(hex, 16);
        i += 5;
        if (unit >= 0xd800 && unit <= 0xdbff) {
          // a high surrogate must be followed by an escaped low surrogate
          const next = text.slice(i, i + 6);
          const m = /^\\u([0-9a-fA-F]{4})$/.exec(next);
          const low = m ? parseInt(m[1], 16) : -1;
          if (low < 0xdc00 || low > 0xdfff) fault("a lone surrogate (a high surrogate without its low surrogate)");
          out += String.fromCharCode(unit, low);
          i += 6;
          continue;
        }
        if (unit >= 0xdc00 && unit <= 0xdfff) fault("a lone surrogate (a low surrogate on its own)");
        out += String.fromCharCode(unit);
        continue;
      }
      // a raw surrogate pair is two code units in the text; a lone one is refused
      if (code >= 0xd800 && code <= 0xdbff) {
        const low = text.charCodeAt(i + 1);
        if (!(low >= 0xdc00 && low <= 0xdfff)) fault("a lone surrogate in a string");
        out += text.slice(i, i + 2); i += 2; continue;
      }
      if (code >= 0xdc00 && code <= 0xdfff) fault("a lone surrogate in a string");
      out += c; i++;
    }
    return out;
  }

  function number() {
    const start = i;
    const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i));
    if (!m) fault("not a number");
    i += m[0].length;
    const n = Number(m[0]);
    if (!Number.isFinite(n)) { i = start; fault(`the number ${m[0]} is not one a double holds (not finite)`); }
    return n;
  }

  function value() {
    ws();
    if (i >= text.length) fault("the text ends before a value");
    const c = text[i];
    if (c === "{") {
      i++; ws();
      const out = {};
      const seen = new Set();
      if (text[i] === "}") { i++; return out; }
      for (;;) {
        ws();
        const at = i;
        const k = string();
        if (seen.has(k)) { i = at; fault(`the member ${JSON.stringify(k)} twice in one object`); }
        seen.add(k);
        ws(); expect(":");
        const v = value();
        // a member named like an inherited property is still a member of this object alone
        Object.defineProperty(out, k, { value: v, enumerable: true, writable: true, configurable: true });
        ws();
        if (text[i] === ",") { i++; continue; }
        expect("}");
        return out;
      }
    }
    if (c === "[") {
      i++; ws();
      const out = [];
      if (text[i] === "]") { i++; return out; }
      for (;;) {
        out.push(value());
        ws();
        if (text[i] === ",") { i++; continue; }
        expect("]");
        return out;
      }
    }
    if (c === "\"") return string();
    if (c === "t") { if (text.startsWith("true", i)) { i += 4; return true; } fault("not a value"); }
    if (c === "f") { if (text.startsWith("false", i)) { i += 5; return false; } fault("not a value"); }
    if (c === "n") { if (text.startsWith("null", i)) { i += 4; return null; } fault("not a value"); }
    if (c === "-" || (c >= "0" && c <= "9")) return number();
    return fault("not a value");
  }

  const v = value();
  ws();
  if (i < text.length) fault("text after the value");
  return v;
}

module.exports = { JsonFault, parseStrict };
