# g1.inference, version 1: canonical forms

Three things have a canonical form in this profile. Each rule is named and versioned here; a
change of any of them is another version of the profile.

## 1. Text normalization (`text/1`)

Applied to the document before it is hashed into the task description, and to every value of
kind `span` and to the document before the grounding check (C2):

1. Unicode normalization form C (NFC).
2. Every run of Unicode white space (the characters JavaScript's `\s` matches) becomes one space
   (U+0020).
3. Leading and trailing white space is removed.

Case is kept: `Invoice` and `invoice` are different text. Nothing else is changed.

## 2. The canonical result (`result/1`)

The delivered text is parsed as JSON. The parsed value is written in the canonical form of RFC 8785
(JSON Canonicalization Scheme): members sorted by their UTF-16 code units, no white space, strings
escaped as JSON requires, and numbers written as section 3.2.2.3 of that RFC says - by ECMAScript's
`Number::toString`, the shortest text that reads back to the same double, so that `1250.0` is
`1250` and `14.5` stays `14.5`. A number that is not finite cannot occur in JSON. This differs in
one point from the canonical form of this repository's records (`client/lib/canonical.js`), which
refuses a number that is not an integer: a result may carry an amount such as `14.5`. The
canonical result is the UTF-8 bytes of that text; its hash is `keccak256` of those bytes. The
limit of the profile applies to those bytes (`x-output-limit-bytes` of the output schema).

## 3. The task description (`task/1`)

A record in the canonical form of section 2, with these members and no other:

| Member | Content |
| --- | --- |
| `taskClass` | `structured-extraction/1` |
| `instruction` | `keccak256` of the UTF-8 bytes of the published instruction text, as published |
| `schema` | `keccak256` of the canonical text of the output schema |
| `document` | `keccak256` of the UTF-8 bytes of the document after `text/1` |

The content key is `keccak256` of the canonical text of the task description. Two tasks are the
same task exactly when their descriptions are equal; the same document under another instruction
or another schema is another task (`docs/production-service.md` 4.1).

## 4. Comparison of values (for C3)

After normalization, a span is compared as text; a number as a decimal (`1250` and `1250.0` are
equal; `1250.001` is not); a date as its `YYYY-MM-DD` text; an enum as text; a list element by
element in order; `null` equals `null` only.
