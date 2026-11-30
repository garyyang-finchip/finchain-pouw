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

The delivered text is parsed as JSON, strictly: a text in which a member name occurs twice in one
object, a number no double holds (`1e400`), or a lone surrogate, is not a result and is rejected
under C1 with the reason `invalid-json` (RFC 8785 section 3.1 and 3.2.2.2; `client/lib/json.js`),
and the parser never keeps the last of two members. The parsed value is written in the canonical
form of RFC 8785 (JSON Canonicalization Scheme): members sorted by their UTF-16 code units, no
white space, strings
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

After normalization, a span is compared as text; a number as the double it parsed to, exactly -
`1250` and `1250.0` are the same double and equal; `1250.001` is not; `0` and `1e-13` are two
values - with no tolerance (version 1 declares none; a tolerance, if ever wanted, is another
version of this rule); a date as its `YYYY-MM-DD` text; an enum as text; a list element by
element in order; `null` equals `null` only. Two numbers that are the same double have the same
canonical text under section 2, so the comparison agrees with the canonical form.

## 5. The schema's keywords (for C1)

The output schema is enforced in full by the validator of `client/lib/jsonschema.js`: `type`,
`enum`, `const`, `required`, `properties`, `additionalProperties`, `items`, `minItems`,
`maxItems`, `uniqueItems`, `minLength`, `maxLength`, `pattern`, `minimum`, `maximum`, `anyOf`. A
schema that uses any other keyword is refused when it is read, not read in part. Members are the
object's own: a member named like an inherited property (`constructor`) is a member of the
delivered object and, where the schema does not name it, not a field of the schema.
