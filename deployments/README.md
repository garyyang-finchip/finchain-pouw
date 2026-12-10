# Deployment manifests

A deployment of the protocol is described by one manifest. It is the only place where a chain is
named: the contracts take every address through their constructors, and the ledger derives its
domain from the chain id and its own address when it is deployed (`docs/decisions.md`, A13).

The reference client is given a manifest and an endpoint and nothing else. It reads the policy and
the seed source from the ledger itself and refuses a manifest whose chain id, policy or seed source
do not agree with what the chain says, so a wrong manifest cannot point it at contracts that do
not belong together.

## Format (`finchain-pouw.deployment/1`)

```json
{
  "schema": "finchain-pouw.deployment/1",
  "name": "finchain-sepolia-r2",
  "environment": "public-testnet",
  "labels": ["controlled-self-test", "operator-wallet-integration"],
  "chainId": 85422,
  "rpc": "https://...",
  "logChunk": 50000,
  "deployBlock": 0,
  "protocol": "0.1.3",
  "contracts": {
    "GenesisPolicy": "0x...",
    "SeedSource": "0x...",
    "GenesisLedger": "0x...",
    "AuditV1": "0x...",
    "TenderAdapter8414": "0x..."
  },
  "code": {
    "GenesisLedger": { "contract": "GenesisLedger", "codeHash": "0x...", "deployTx": "0x...", "block": 0 }
  },
  "external": {
    "taskToken8414": { "address": "0x...", "deployBlock": 0, "codeHash": "0x..." }
  },
  "clock": { "genesisTime": 0, "epochDuration": 7200 }
}
```

| Field | Meaning |
| --- | --- |
| `schema` | fixed; the client refuses any other value |
| `name` | the deployment's name, copied into every record made from it |
| `environment` | `local-devnet`, `public-testnet` or `mainnet`, copied into every record, the way `finchain` labels its evidence |
| `labels` | optional; what kind of exercise the deployment is, copied into every record: `controlled-self-test` when every party belongs to one operator, `operator-wallet-integration` when the parties are keys an operator holds and no agent's account takes part, `contract-account-integration` when the parties are contract accounts. A label describes the deployment as a whole; an epoch's `mode` is a separate field of its audit |
| `chainId` | checked against the endpoint |
| `rpc` | optional public endpoint; `--rpc` or `POUW_RPC` take precedence. Never an endpoint that carries an access key |
| `logChunk` | optional; the largest range of blocks the chain's public endpoint serves in one log query. The client reads logs in ranges of this size unless told otherwise |
| `deployBlock` | the block of the first contract of the deployment: where the client starts reading the ledger's and the policy's logs |
| `protocol` | the version of this repository the contracts were deployed from |
| `contracts.GenesisLedger` | required; the one address the client trusts the manifest for |
| `contracts.GenesisPolicy`, `contracts.SeedSource` | must equal what the ledger reports. An audit can do without them; `pouw verify` cannot |
| `contracts.AuditV1`, `contracts.TenderAdapter8414` | the modules as deployed. For an audit, the modules in force are read from the policy's own events, per epoch; `pouw verify` requires both and checks that the profiles in force name them |
| `code.<role>` | for each of the five contracts: the build it was deployed from (`build/<contract>.json`), the hash of the code at its address, the deployment transaction and its block. `pouw verify` compares the code on chain with the build, the immutable values aside, and with this hash; a manifest that leaves one of the five out fails the check, because nothing would then be known about that contract |
| `external.taskToken8414` | the ERC-8414 contract the adapter reads: its address, the block it was deployed in - no tender's history begins earlier - the transaction that created it where the configuration names one (`deployTx`), and the hash of its code when the adapter was pointed at it |
| `clock` | the genesis time and the epoch length. They are immutable in the policy; `pouw verify` checks them |

What a manifest is not: it holds no key, no parameter and no profile. Parameters, profiles,
admissions and operator declarations are on chain, versioned by epoch, and the client replays them
from the policy's events.

A later version of the contracts is another deployment with another manifest, which names the
deployment it supersedes; the earlier manifest stays, because the earlier ledger stays readable
and auditable (`docs/decisions.md`, A35). That field, `supersedes`, comes with the manifest of
ledger v2 below.

## The manifest of a ledger v2 deployment

A deployment of ledger v2 (`docs/ledger-v2.md`) has a manifest of schema
`finchain-pouw.deployment/2`, written by `scripts/deploy-v2.js`. Its members beside those of the
table above, whose meaning stays:

| Field | Meaning |
| --- | --- |
| `contracts`, `code` | the roles `GenesisPolicyV2`, `SeedSource`, `GenesisLedgerV2`, `AuditV1`, `TenderAdapter8414V2`, and `FogaCellGuard` where the deployment binds it; every build from `build/v2/`, the seed source being v2's own copy of `L1BlockSeedSource` or `PrevBlockSeedSource` |
| `deployBlock`, `policyDeployBlock` | where the policy's log is read from: the block of the policy, the first contract, or an earlier one; never a later one. `code.GenesisPolicyV2.block` is the exact block, held to the deployment transaction |
| `ledgerDeployBlock` | where the ledger's log is read from: the ledger's block or an earlier one; `code.GenesisLedgerV2.block` is the exact block |
| `tenderDeployBlock` | where the tenders' log is read from: the block of the ERC-8414 contract, which the configuration must state, and the same as `external.taskToken8414.deployBlock`. It is held to the chain, not only to that field: the contract had no code at the block before it, or its creation transaction is at or after it; otherwise the start is reported as not verified, and the deployment refuses it |
| `guards` | for each contract account bound to a guard: the guard, the build where it is the deployment's own, the guard's code hash as the policy recorded it, the binding version and its first epoch. Every account the policy bound a guard to must be here: one left out is a finding |
| `supersedes` | the deployment this one supersedes: its name, chain and ledger, and the SHA-256 of its manifest file, which is a commitment and is not checked against that file. Nothing of the superseded deployment is read beyond its code, and nothing of it is changed |

`client/lib/manifest2.js` checks a deployment against such a manifest at one block, and the
audit of an epoch of ledger v2 connects from it. Its configuration is of schema
`finchain-pouw.deploy-config/2`: that of the kernel with an operator cap in each parameter
version, the start of the tenders' log, a guard per contract account, and `supersedes.manifest`,
the path of the superseded manifest relative to the configuration. Its record is
`finchain-pouw.deployment-record/2`. The manifest and the record are created and never replace a
file, and from release 0.2.1 a journal created before anything is sent holds every transaction
the moment it is taken, its outcome after it, and in the end the manifest and the record; from
release 0.2.2 each event is also shown on the standard error first, and a journal that cannot be
written stops the deployment, which then lists the transactions it took there. The first v2
deployment on a public chain is round R2b's on Finchain Sepolia (`finchain-sepolia-r2b.json`), and
the first on the Finchain mainnet that of phase 1 (`finchain-mainnet-p1.json`); the rehearsal
makes one on a development network.

## Making a deployment

A deployment is made by `scripts/deploy.js` from a configuration file and the builds committed
under `build/`; the host that deploys needs no compiler. The configuration
(`finchain-pouw.deploy-config/1`) says what a manifest does not: the epoch length, the seed
source, the parameter versions and from which epoch each applies, the profiles, the parties with
their admission and declared operator, and what the steward sends each party for gas. The script
checks what it can before sending anything, sends nothing without `--yes`, and afterwards reads
everything back - the code against the builds, the wiring, and the policy as an auditor will
replay it. It writes the manifest and a deployment record (`finchain-pouw.deployment-record/1`)
that lists every transaction and the hash of every build used. `docs/r2-runbook.md` has the steps.

## Files in this directory

| File | What it is |
| --- | --- |
| `finchain-mainnet-p1.config.json` | the configuration of phase 1 on the Finchain mainnet (`finchain-pouw.deploy-config/2`, `docs/mainnet-operation.md`, A91): chain 8454, environment `mainnet` with the labels `controlled-self-test` and `test-points`, the parameters round R2b used from its epoch 1 as the one version from epoch 0, the two built-in profiles, the keys `inf-demander` and `inf-worker` under operators 3 and 4, no cell guard. It names no ERC-8414 contract: `scripts/deploy-v2.js --task-token` takes the record of `scripts/deploy-task-token.js` |
| `finchain-mainnet-p1.json` | the manifest of phase 1 on the Finchain mainnet (`finchain-pouw.deployment/2`), byte for byte as `scripts/deploy-v2.js --task-token` wrote it on E05 on 2026-12-05: chain 8454, ledger `0x86e57747196B4f19E39B790c291643e09320A71D`, genesis time 1796463161 (2026-12-05T09:32:41Z), epochs of 7200 s, its contracts deployed in blocks 719494 to 719498, the tenders read from the deployment's own ERC-8414 contract `0x027bf3a7fcDD293d440bC9faD09bf62f38830451` from its block 719097. `pouw verify` found it a MATCH at finalized block 757735; the records are in `evidence/p1/` |
| `finchain-mainnet-p1-inference.json` | the manifest of the `g1.inference` profile of phase 1, byte for byte as `scripts/deploy-inference.js` wrote it on E05: `finchain-mainnet-p1.json`, which it names by SHA-256 under `extends`, with the verifier `0x5BE2079D4aD552987C9538C7B720F4a58E2398D1` and the module `0x56EaC24357c2fd4DA8D5a43Bd54B2D1AD6Ff4f99` added, deployed in blocks 719516 and 719517, and version 1 from epoch 0 with its set's root and issuers' root. Its name is the deployment's, `finchain-mainnet-p1`. The input of phase 1's round, its check at a finalized block and its audits |
| `finchain-sepolia-r2b.config.json` | the configuration of round R2b on Finchain Sepolia (`finchain-pouw.deploy-config/2`, `docs/r2b-operation.md`): ledger v2, the parameters of round R2a with an operator cap of 5000, the OG and cell-b as Cell Accounts under one operator behind the cell guard, a delegate of each, the ERC-8414 contract's log held to its creation transaction, and round R2a superseded. Deployed on 2026-11-28 as `finchain-sepolia-r2b.json` below |
| `finchain-sepolia-r2.config.json` | the configuration of round R2a on Finchain Sepolia: two-hour epochs, a 10 / 90 split, epoch 0 as a controlled self-test and a standard version from epoch 1, two wallets of one operator (`docs/decisions.md`, A34) |
| `finchain-sepolia.identities.json` | public addresses for `scripts/identity-check.js` and `scripts/cell-probe.js`, with the environment they are of (`public-testnet`, from release 0.1.11): the two FOGA cells on Finchain Sepolia, each with its Cell Account and its owner-wallet address, and the tender of their recorded business loop |
| `finchain-sepolia-r2b.json` | the manifest of round R2b on Finchain Sepolia (`finchain-pouw.deployment/2`), byte for byte as `scripts/deploy-v2.js` wrote it on E05: chain 85422, ledger `0xA37C344559cebC73086DBfAe8fF8c7a7dFd5577C`, genesis time 1795923000 (2026-11-29T03:30:00Z), epochs of 7200 s, its contracts deployed in blocks 718288 to 718306, round R2a's ledger named as superseded. `pouw verify` found it a MATCH at finalized block 730812. It is the input of the round's audits and of its hosted audit (`docs/r2b-operation.md`, steps 7 and 8); the deployment's records are in `evidence/r2b/` |
| `finchain-sepolia-i2.json` | the manifest of round I2 on Finchain Sepolia, byte for byte as `scripts/deploy-inference.js --add-version` wrote it on E05: round I1's manifest, which it names by SHA-256 under `extends`, with version 2 of the `g1.inference` profile on the same module, registered from epoch 40 in blocks 896643 to 896645 with its set's root `0xddca01d4d78f62f31e6ec2cdddc90429fd7a8880b6f9eb1ad849fa0e787f58e6`. Its name is the deployment's, `finchain-sepolia-r2b`. The input of round I2's audit; the round's records are in `evidence/i2/` |
| `finchain-sepolia-i1.json` | the manifest of round I1 on Finchain Sepolia (`finchain-pouw.deployment/2`), byte for byte as `scripts/deploy-inference.js` wrote it on E05: the R2b manifest, which it names by SHA-256 under `extends`, with the `g1.inference` verifier `0x3471398200911efe407CdDb458f0D128dCdD0114` and module `0x5C11bEF622205716423a3A436f15283405404Db0` added, deployed in blocks 871455 to 871464, and the profile's version 1 from epoch 33 with its set's root and issuers' root. Its name is the deployment's, `finchain-sepolia-r2b`. It is the input of round I1's audit and of round I2's new version (`docs/inference-operation.md` 6, 10); the round's records are in `evidence/i1/` |
| `finchain-sepolia-r3.round.json` | the round file of round R3 (`finchain-pouw.round/1`, `docs/r3-plan.md` 3, `docs/ledger-v2.md` 13.3): a view of the deployment of round R2b, used again - bound to `finchain-sepolia-r2b.json` by its SHA-256, the chain, the ledger and the tender contract, with parameter version 2's every value and their hash, the round's own environment and labels, the steward and its scope; the parties, the epochs and the tender are null until the operation package fills them in. The client takes it with `--round`, and every step that sends under it is held to it before its first transaction (P103); `pouw round-check` reads the state it names at one block, before the round (`ready`, `tender`) and after it (`review`) |
| `finchain-sepolia-r3-w2.round.json` | the round file of round R3's second worker (`docs/r3-operation.md` 4.1, `docs/decisions.md` 45.3): the same deployment, parameter version, steward, demander, operators and epochs as `finchain-sepolia-r3.round.json`, its own worker and its own tender; the two workers under one operator, the project's common control |
| `finchain-sepolia-r2.json` | the manifest of round R2a on Finchain Sepolia, byte for byte as `scripts/deploy.js` wrote it on the host of the round: chain 85422, ledger `0x7180CdDA4aE494f551d196146E6fcCB717675F1a`, genesis time 1795489148 (2026-11-24T02:59:08Z). It is the input of the hosted audit (`docs/r2-runbook.md`, step 7). An earlier deployment from the same configuration was left unused; its manifest is not here, and its records are submitted apart from this deployment's |

`finchain-sepolia-r2.json` is the first manifest of a public deployment here. A manifest says
where a deployment is and what was deployed. A round file is not a manifest: it names a manifest
and says what one round expects of the chain's state, and the records made under it carry its
labels in place of the manifest's. It is not evidence that a round passed: that is
what the audits of the round are for, and their acceptance. The rehearsal (`npm run local-run`)
writes its manifests under `out/local-run/` and embeds them in its evidence record.
