/* Имитация на услугите на Google Apps Script, колкото да проверим Code.gs с Node.
   Таблицата се държи като истинската: „234567“ става число, „5/1“ – дата, освен ако текстът започва с апостроф. */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");

function signed(buf) { return Array.from(buf).map(x => (x > 127 ? x - 256 : x)); }

function load(opts) {
  opts = opts || {};
  const state = { sheets: {}, files: {}, trashed: {}, folders: {}, cache: {}, props: {}, triggers: [], clock: opts.clock || null };
  const auto = v => {
    if (typeof v !== "string") return v;
    if (v.startsWith("'")) return v.slice(1);
    if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(v)) return Number(v);
    if (/^\d{1,2}\/\d{1,2}(\/\d{2,4})?$/.test(v)) return new Date(2026, 0, 1);   // „дата“
    return v;
  };
  function makeSheet(name) {
    const data = [];
    const sh = {
      _data: data,
      appendRow: r => { data.push(r.map(auto)); return sh; },
      setFrozenRows: () => sh,
      getLastRow: () => data.length,
      getRange: (row, col, nr, nc) => ({
        getValues: () => data.slice(row - 1, row - 1 + (nr || 1)).map(r => { const o = []; for (let j = 0; j < (nc || 1); j++) o.push(r[col - 1 + j] === undefined ? "" : r[col - 1 + j]); return o; }),
        setValue: v => { data[row - 1][col - 1] = auto(v); }
      }),
      deleteRow: r => { data.splice(r - 1, 1); }
    };
    return sh;
  }
  let fileN = 0;
  const file = id => {
    if (!(id in state.files)) throw new Error("no file");
    return {
      getId: () => id,
      getBlob: () => ({ getDataAsString: () => state.files[id] }),
      setContent: t => { if (state.trashed[id]) throw new Error("trashed"); state.files[id] = t; },
      setTrashed: v => { if (v) state.trashed[id] = true; }
    };
  };
  const folderObj = id => ({ getId: () => id, createFile: (name, text) => { const fid = "f" + (++fileN); state.files[fid] = text; return file(fid); } });
  const ctx = {
    console: { error: () => {}, log: () => {} },
    Date: opts.clock ? class extends Date { constructor(...a) { if (a.length) super(...a); else super(state.clock()); } static now() { return state.clock(); } } : Date,
    SpreadsheetApp: { getActiveSpreadsheet: () => ({
      getSheetByName: n => (state.sheets[n] || null),
      insertSheet: n => (state.sheets[n] = makeSheet(n))
    }) },
    DriveApp: {
      getFolderById: id => { if (!state.folders[id]) throw new Error("no folder"); return folderObj(id); },
      createFolder: n => { const id = "d" + Object.keys(state.folders).length; state.folders[id] = n; return folderObj(id); },
      getFileById: id => file(id)
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: "sha256" }, Charset: { UTF_8: "utf8" },
      computeDigest: (alg, s) => signed(crypto.createHash("sha256").update(String(s), "utf8").digest()),
      computeHmacSha256Signature: (v, k) => signed(crypto.createHmac("sha256", String(k)).update(String(v)).digest()),
      getUuid: () => crypto.randomUUID()
    },
    CacheService: { getScriptCache: () => ({
      get: k => { const e = state.cache[k]; return e && e.until > Date.now() ? e.v : null; },
      put: (k, v, sec) => { state.cache[k] = { v: String(v), until: Date.now() + sec * 1000 }; }
    }) },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => state.props[k] || null, setProperty: (k, v) => { state.props[k] = v; } }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: t => ({ _t: t, setMimeType() { return this; }, getContent() { return this._t; } }) },
    ScriptApp: {
      getProjectTriggers: () => state.triggers, deleteTrigger: () => {},
      newTrigger: fn => ({ timeBased: () => ({ everyDays: () => ({ atHour: () => ({ create: () => state.triggers.push({ getHandlerFunction: () => fn }) }) }) }) })
    }
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "Code.gs"), "utf8"), ctx, { filename: "Code.gs" });
  // call(body) → {status, data}; както клиентът вижда отговора
  ctx.call = body => JSON.parse(ctx.doPost({ postData: { contents: typeof body === "string" ? body : JSON.stringify(body) } }).getContent());
  ctx._state = state;
  return ctx;
}
module.exports = { load };
