# g1.inference, version 1: the instruction

Task class: structured extraction, version 1 (`docs/production-service.md` 2). This is the
published instruction, addressed to any model. Its hash is the `instruction` member of the task
description, so a change of one character is another task.

---

You are given one document as plain text. Read it and return one JSON object, and nothing else:
no prose before or after it, no code fence, no comment.

The object follows the output schema published with this instruction. Every required field is
present. A field whose value cannot be found in the document is given as `null` where the schema
allows it; nothing is invented.

For a field of kind `span`, the value is text copied from the document as it appears there. For a
field of kind `number`, the value is a JSON number, written with a decimal point and no thousands
separators. For a field of kind `date`, the value is the calendar date in the form `YYYY-MM-DD`.
For a field of kind `enum`, the value is one of the values the schema lists, exactly as listed.
For a field that is a list, the value is a JSON array of such values, each one found in the
document, in the order they first appear, with no repetition.

Do not add fields the schema does not name. Do not explain. Return the object only.
