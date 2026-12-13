// The read-only readiness check of a FOGA cell account as a worker of the g1.inference profile
// (specs/cell-adapter/1 section 6; docs/m6-ai-node.md 5, M6-0): everything the chain says about
// the account before any key is used, at one block, with nothing sent. The check reads the policy
// (admission, operator, guard binding, the profile in force), the account's own views (revision,
// owner, operator, guardian, what the operator may call and until when, the daily cap), the
// allow-list pairs the flow needs, and the balance. Each finding names what was expected and what
// was found; an empty list is an account ready to be a worker.
"use strict";

const { ethers } = require("ethers");
const g = require("../genesis");
const chain = require("./chain");

const SCHEMA = "finchain-pouw.cell-check/1";

/// The views of a FOGA cell account this check reads, as the account publishes them (revision 3;
/// specs/cell-adapter/1/abi/FogaCellAccount.views.json).
const ACCOUNT_VIEWS = [
  "function ACCOUNT_VERSION() view returns (uint256)",
  "function owner() view returns (address)",
  "function operator() view returns (address)",
  "function guardian() view returns (address)",
  "function operatorAllowed(address target, bytes4 selector) view returns (bool)",
  "function operatorValidUntil() view returns (uint64)",
  "function operatorDailyValueCap() view returns (uint256)",
];
const ACCOUNT_VERSION_REQUIRED = 3n;

/// The two calls a worker's operator makes through the account: the commitment on the tender
/// contract, the reveal on the verifier.
const SUBMIT_SELECTOR = ethers.id("submitFulfillment(uint256,bytes32,string)").slice(0, 10);
const REVEAL_SELECTOR = ethers.id("reveal((address,uint256,uint256,bytes32,bytes32,bytes32[],uint256,bytes,bytes32,bytes32))").slice(0, 10);

/// A view read that may be absent: an account of another revision, or no contract at all, answers
/// with a revert or empty data; the check records that instead of stopping.
async function tryRead(what, call) {
  try { return { ok: true, value: await call() }; } catch (e) { return { ok: false, error: e.shortMessage ?? e.message, what }; }
}

/// Check one account at the pinned block. `minBalanceWei` is the least balance the check calls
/// ready (the gas of a commitment and a reveal, by default a round figure well above both).
async function cellCheck(ctx, { account, minBalanceWei = ethers.parseEther("0.001"), at = "latest" }) {
  const a = ethers.getAddress(account);
  const o = { blockTag: at };
  const findings = [];
  const note = (what, expected, found) => findings.push({ what, expected: String(expected), found: String(found) });
  const inf = chain.contractsOf(ctx);
  const policy = ctx.policy;
  // the chain's view of the party
  const code = await ctx.provider.getCode(a, at);
  const hasCode = code !== "0x";
  if (!hasCode) note("account code", "a contract account", "no code at the address");
  const admitted = await policy.isAdmitted(a, o);
  if (!admitted) note("policy admission", "admitted", "not admitted");
  const operator = Number(await policy.operatorOf(a, o));
  if (operator === 0) note("policy operator", "declared under an operator", "no operator");
  const [guard, bindingVersion] = await policy.guardOf(a, o);
  const manifestGuard = (ctx.manifest ?? ctx.deployment ?? {}).contracts?.FogaCellGuard ?? null;
  if (guard === ethers.ZeroAddress) note("guard binding", manifestGuard ? `the deployment's FogaCellGuard ${manifestGuard}` : "a guard bound", "no guard bound");
  else if (manifestGuard && ethers.getAddress(guard) !== ethers.getAddress(manifestGuard)) note("guard binding", `the deployment's FogaCellGuard ${manifestGuard}`, guard);
  const epoch = Number(await policy.currentEpoch(o));
  const profile = await policy.activeProfile(g.profileKey(chain.PROFILE), epoch, o);
  const profileOk = profile.version !== 0n && profile.module !== ethers.ZeroAddress;
  if (!profileOk) note("profile in force", `${chain.PROFILE} registered for epoch ${epoch}`, "none");
  else if (ethers.getAddress(profile.module) !== ethers.getAddress(inf.module.target)) note("profile module", inf.module.target, profile.module);
  // the account's own views
  const acct = new ethers.Contract(a, ACCOUNT_VIEWS, ctx.provider);
  const views = {};
  for (const name of ["ACCOUNT_VERSION", "owner", "operator", "guardian", "operatorValidUntil", "operatorDailyValueCap"]) {
    const r = hasCode ? await tryRead(name, () => acct[name](o)) : { ok: false, error: "no code", what: name };
    views[name] = r.ok ? r.value : null;
    if (!r.ok) note(`account.${name}`, "a FOGA cell account's view", `not readable (${r.error})`);
  }
  if (views.ACCOUNT_VERSION !== null && views.ACCOUNT_VERSION !== ACCOUNT_VERSION_REQUIRED) note("account.ACCOUNT_VERSION", ACCOUNT_VERSION_REQUIRED, views.ACCOUNT_VERSION);
  if (views.operator !== null && views.operator === ethers.ZeroAddress) note("account.operator", "an operator key set", "none");
  // a one-key account (owner and operator the same key, revision 3) acts as its owner: the
  // allow-list, the validity and the daily cap are not consulted for it, so they are recorded
  // and not findings (specs/cell-adapter/1 section 3; FOGA's cell-account revision 3)
  const oneKey = views.owner !== null && views.operator !== null && views.operator !== ethers.ZeroAddress && ethers.getAddress(views.owner) === ethers.getAddress(views.operator);
  const block = await ctx.provider.getBlock(at);
  if (!oneKey && views.operatorValidUntil !== null && views.operatorValidUntil !== 0n && views.operatorValidUntil <= BigInt(block.timestamp)) note("account.operatorValidUntil", `after the block's time ${block.timestamp}`, views.operatorValidUntil);
  // what the operator may call: the commitment on the tender contract, the reveal on the verifier
  const pairs = [
    { name: "submitFulfillment on the tender contract", target: inf.tender.target, selector: SUBMIT_SELECTOR },
    { name: "reveal on the verifier", target: inf.verifier.target, selector: REVEAL_SELECTOR },
  ];
  const allowed = {};
  for (const p of pairs) {
    const r = hasCode ? await tryRead(p.name, () => acct.operatorAllowed(p.target, p.selector, o)) : { ok: false, error: "no code" };
    allowed[p.name] = r.ok ? r.value : null;
    if (!r.ok) note(`account.operatorAllowed(${p.name})`, "readable", `not readable (${r.error})`);
    else if (!r.value && !oneKey) note(`account.operatorAllowed(${p.name})`, "allowed", "not allowed");
  }
  const balance = await ctx.provider.getBalance(a, at);
  if (balance < minBalanceWei) note("account balance", `at least ${ethers.formatEther(minBalanceWei)} ETH for gas`, `${ethers.formatEther(balance)} ETH`);
  return {
    account: a, hasCode, admitted, operator, guard, guardBindingVersion: bindingVersion, epoch,
    profile: profileOk ? { name: chain.PROFILE, version: profile.version, module: profile.module, unitSetRoot: profile.unitSetRoot, issuerSetRoot: profile.issuerSetRoot } : null,
    accountViews: views, oneKey, operatorAllowed: Object.fromEntries(pairs.map((p) => [p.name, { target: p.target, selector: p.selector, allowed: allowed[p.name] }])),
    balance, minBalanceWei, ready: findings.length === 0, findings,
  };
}

/// The lines of a check, for the terminal.
function text(r, pinNumber) {
  const v = r.accountViews;
  const lines = [
    `cell ${r.account} at block ${pinNumber}: ${r.ready ? "READY to be a worker of the g1.inference profile" : `NOT READY (${r.findings.length} finding(s))`}`,
    `  policy: ${r.admitted ? "admitted" : "not admitted"}, operator ${r.operator}, guard ${r.guard} binding ${r.guardBindingVersion}, epoch ${r.epoch}${r.profile ? `, profile ${r.profile.name} v${r.profile.version} (module ${r.profile.module})` : ", no profile in force"}`,
    `  account: ${r.hasCode ? "with code" : "no code"}, revision ${v.ACCOUNT_VERSION ?? "?"}, owner ${v.owner ?? "?"}, operator ${v.operator ?? "?"}, guardian ${v.guardian ?? "?"}, operator valid until ${v.operatorValidUntil === null ? "?" : v.operatorValidUntil === 0n ? "no limit" : new Date(Number(v.operatorValidUntil) * 1000).toISOString()}, daily cap ${v.operatorDailyValueCap === null ? "?" : `${ethers.formatEther(v.operatorDailyValueCap)} ETH`}`,
    ...(r.oneKey ? ["  one key: owner and operator are the same key, which the account treats as its owner - the allow-list, the validity and the daily cap do not apply to it; the pairs below are recorded for the day the keys are separated"] : []),
    ...Object.entries(r.operatorAllowed).map(([name, p]) => `  operator may call ${name} (${p.target} ${p.selector}): ${p.allowed === null ? "unknown" : p.allowed ? "yes" : r.oneKey ? "no (not applied: one key)" : "NO"}`),
    `  balance ${ethers.formatEther(r.balance)} ETH (ready needs ${ethers.formatEther(r.minBalanceWei)})`,
    ...r.findings.map((f) => `  finding: ${f.what}: expected ${f.expected}, found ${f.found}`),
  ];
  return lines.join("\n");
}

module.exports = { SCHEMA, ACCOUNT_VIEWS, ACCOUNT_VERSION_REQUIRED, SUBMIT_SELECTOR, REVEAL_SELECTOR, cellCheck, text };
