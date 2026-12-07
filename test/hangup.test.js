// A long run outlives the terminal it was started from (scripts/lib/common.js ignoreHangup): a
// hangup sent to its whole process group, as a shell sends it to its jobs when the terminal goes,
// ends neither the run nor a Node.js step it is running. Without it, both end - Node.js restores the
// default disposition of every signal at startup, so nohup alone does not keep them.
"use strict";

const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const { expect } = require("chai");

const root = path.join(__dirname, "..");
const common = path.join(root, "scripts", "lib", "common.js");

// a parent that may ignore the hangup, and a Node.js child it starts with its own environment; the
// child says when it is up, each says when it finishes
const parentSource = (ignore) => `
  ${ignore ? `require(${JSON.stringify(common)}).ignoreHangup();` : ""}
  const { spawn } = require("child_process");
  const child = spawn(process.execPath, ["-e", "console.log('child up'); setTimeout(() => console.log('child done'), 1500)"],
    { env: process.env, stdio: ["ignore", "inherit", "inherit"] });
  child.on("exit", (code, signal) => { console.log("child exit " + (signal || code)); setTimeout(() => console.log("parent done"), 100); });
`;

function runGroup(ignore) {
  return new Promise((resolve) => {
    // a process group of its own, as a job of a shell has
    const p = spawn(process.execPath, ["-e", parentSource(ignore)], { detached: true, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let sent = false;
    p.stdout.on("data", (d) => {
      out += d;
      if (!sent && out.includes("child up")) { sent = true; setTimeout(() => process.kill(-p.pid, "SIGHUP"), 200); }
    });
    p.stderr.on("data", (d) => { out += d; });
    p.on("exit", (code, signal) => resolve({ out, code, signal }));
  });
}

describe("a long run ignores a hangup", function () {
  this.timeout(20000);
  before(function () { if (process.platform === "win32") this.skip(); });

  it("with ignoreHangup, the run and its Node.js step both finish after a hangup to their process group", async () => {
    const r = await runGroup(true);
    expect(r.signal).to.equal(null);
    expect(r.code).to.equal(0);
    expect(r.out).to.include("child done");
    expect(r.out).to.include("child exit 0");
    expect(r.out).to.include("parent done");
  });

  it("without it, the same hangup ends the run", async () => {
    const r = await runGroup(false);
    expect(r.signal).to.equal("SIGHUP");
    expect(r.out).to.not.include("parent done");
  });

  it("is called by the scripts that wait for epochs or deadlines: pq3-run.js and inference-round.js", () => {
    for (const s of ["pq3-run.js", "inference-round.js"]) {
      expect(fs.readFileSync(path.join(root, "scripts", s), "utf8"), s).to.match(/c\.ignoreHangup\(\);/);
    }
  });
});
