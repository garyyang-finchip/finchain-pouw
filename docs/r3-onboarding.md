# Taking part in round R3: a guide for the third party

Status: **draft, release 0.2.5.** Written for a participant who is not the operator of this
repository. The commands are those of the client's next release; the round's operation package
(`r3-operation.md`, release 0.4.3, with a second worker in release 0.4.8) names the exact commit,
the epochs and the addresses before anything is sent. Its two workers are employees of the
project, under its common control and declared under one operator, recorded as internal
operational verification; what follows holds for them as for a participant from outside.

## What round R3 is

Finchain PoUW records useful work in a ledger on Finchain Sepolia, a public test network, and
recomputes from the chain alone who did what in each two-hour epoch. Round R3 is the first in which
a participant the operator does not hold takes part. You would be a worker under an operator of
your own: you do one small job each epoch the ledger asks of every worker (the G0 job, which audits
the epoch before), and you deliver to one test tender that the operator's demander posts and pays.

It is a test. The points the ledger allocates are test points: they are a figure the ledger
computes, nothing is issued to you, credited to you or claimable, and they carry no right to any
token. Taking part makes you no partner of the operator, and your work is not presented as
external demand or as independent verification.

## What you need

- A computer with Node.js 22 and git. No Finchain node, no FOGA installation and no code of your
  own: the reference client of this repository is all you run.
- A key you make yourself, on your machine, with the client's `scripts/keys.js`. It prints your
  address and nothing else. Keep the key file to yourself: nobody from the project asks for it,
  and nobody else should hold it.
- A little Sepolia ETH on Finchain for gas. The project can send it to your address; if it does,
  that funding is recorded as such.
- The public endpoint `https://rpc.finchain.one`.

## What happens

1. You send the project your address - the address only.
2. The steward admits your address and declares it under operator 2. Both take effect from the
   next epoch. You are told before this what the steward can do (below).
3. In the round's first epoch you run the G0 job with `node client/pouw.js work` and your key, and
   you deliver to the test tender with the client's tender command; the demander accepts your
   delivery, and the tender pays its bounty from its escrow to your address.
4. In the next epoch you run the G0 job again; it recomputes the epoch before.
5. If you wish, you run `node client/pouw.js audit` on your machine after the epochs are closed,
   and send the record. It reads the public endpoint and needs no key.

Every command writes a record; the project asks you to send the records the round's acceptance
names, by any channel you like. A command that finds its work already on chain sends nothing: a
job whose receipt is recorded, a submission of the same result. If a run of yours stops after it
sent a transaction, its record or journal holds the transaction's hash; the operation package
says what to look up before running the step again, and `tender <step> --resume <that file>`
reads the transaction back and sends nothing. Under the round file the project gives you, the
client sends only what the round allows - your key for the worker's steps, in the round's epochs
- and says what it refused and why, with nothing sent.

If you join as an operator with several addresses, the key a node runs the PoUW work with is an
independent work wallet of that operator, declared under its operator number; it is not the
FOGA account of the node, which is a contract, and whose own participation goes by a permit
(`ledger-v2.md` 13.2). The manual the project gives its own nodes names the first path as such.

## What the steward can do

The steward of this round is one key, held by the project. It can admit an address and withdraw an
admission, declare which operator an address belongs to (each from the next epoch), register a
new parameter version for a later epoch, and pause recording, which takes effect at once. It
cannot change a receipt, a status, a total or an allocation once recorded, and every one of its
actions is a public transaction. The round is a permissioned
pilot for test points; this is not the governance of a public network.

## What is published

Your address, the transactions you send, the records you choose to send, and the round's results
are public: the chain is, and the evidence of the round is committed to this repository. Nothing
else about you is recorded unless you ask for it to be.

## What the round will say, and what it will not

It will say that an address under operator 2, run by you with the reference client, did the G0 job
and delivered to a tender, and that the epochs were recomputed alike in more than one place. It
will report the relation the ledger found between you and the demander as the ledger gave it.

It will not say that you are independent of the operator in any sense beyond your declaration, that
anyone bought your work as a customer, or that a model or an agent did the work.
