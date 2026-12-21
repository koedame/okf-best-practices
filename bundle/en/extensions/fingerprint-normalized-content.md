---
type: Practice
title: "OKF fingerprint: fingerprint the normalized content, not the raw file"
description: "How to compute a page fingerprint for OKF stale detection. Build it from type, title, description and a normalized body, so whitespace, line endings, link edits and generated sections do not count as change. A raw-file hash flags edits that changed no meaning and makes every downstream page look stale."
tags: [extensions, fingerprints, staleness]
x-okfbp-nav-title: "Fingerprint normalized content"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF fingerprint: fingerprint the normalized content, not the raw file

If you record a fingerprint of a page so that you can tell later whether it changed, build it from the parts that carry meaning, after normalizing them. A hash of the raw file changes when someone strips trailing spaces, when a Windows checkout converts line endings, or when a tool rewrites a generated section. Each of those then asks every page that depends on it to be checked again, for nothing.

## The problem a raw hash creates

Our traceability tool records dependencies between documents. When document B depends on document A, B stores the fingerprint A had when someone last confirmed that B still agreed with it. If A's fingerprint changes, B is flagged for another check.

With a hash of A's raw bytes, all of these would flag B:

- adding a blank line to A,
- a checkout on another operating system turning LF into CRLF,
- a tool recording `verified` in A's frontmatter,
- regenerating the list of links at the end of A,
- someone confirming A without changing a word of it.

None of them changes what B relied on.

We counted how often this happens in practice. We took every commit that modified a traceability document in two repositories, about 8,700 modifications in one and about 7,200 in the other, and computed the document's fingerprint before and after each one. A raw-file hash changes on every modification by definition. The normalized fingerprint stayed the same in 69% and 70% of them. Weighted by how many documents link to each changed document, 52% and 66% of the re-checks a raw hash would have raised were avoided. Almost all of these modifications touched only frontmatter outside the four parts (links, trust records, tool bookkeeping); the rest were whitespace and blank lines in the body, or the generated section. Line endings alone never changed in either history.

The specification draws the same line for `generated.at`: it marks the last meaningful change to the content, and changes to whitespace, formatting or link repair do not update it ([OKF v0.3 §5.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). A fingerprint should follow the same rule.

## What we did

The fingerprint is the first 16 hex characters of a SHA-256 over four parts: `type`, `title`, `description`, and the body after normalization.

```text
fingerprint(page):
    body = page.body
    body = remove_generated_section(body)      # text between the tool's begin/end markers
    body = body.replace("\r\n", "\n")
    body = strip_trailing_whitespace_on_each_line(body)
    body = collapse_runs_of_blank_lines(body)
    material = join("\n", page.type, page.title, page.description, body)
    return sha256(material).hex()[:16]
```

What this leaves out, on purpose:

- **Other frontmatter keys.** Links, trust records and tool bookkeeping are not content. Recording a check must not look like an edit.
- **The generated section.** The tool writes a list of links at the end of each page between two marker comments. Regenerating it does not change the fingerprint.
- **Line endings and trailing whitespace.**

The same normalization applies when one bundle points into another. The checked fingerprint stored for a document in another bundle is this fingerprint, not a raw-file hash, so the other bundle confirming its page or adding a blank line does not flag ours.

For code files that documents describe, we hash the file after converting CRLF to LF. Two people checking out the same commit on different operating systems get the same hash.

```yaml
x-acme-relations:
  - type: uses
    target: ../modules/export-pipeline.md
    checked_fingerprint: 4c7d0e9a12b3f655    # fingerprint of the target when last confirmed
```

When `checked_fingerprint` no longer matches the target's current fingerprint, the link is reported as needing another check.

## What it costs, and when not to do it

- **A normalization rule is a decision you must keep stable.** If you change it, every stored fingerprint stops matching at once. Treat it as part of your document shape and version it ([Version your document shape](version-your-document-shape.md)).
- **Some real changes get through.** A change only to a key outside the four parts does not move the fingerprint. That is the intent, but you have to accept it: if a key carries meaning for your readers, add it to the material.
- **Some meaningless changes still count.** Rewording a sentence without changing its meaning changes the fingerprint. A tool cannot tell; a person marking the edit as trivial can ([Trivial stamps hide real changes](../trust/trivial-stamps-hide-real-changes.md)).

If nothing depends on a page's fingerprint, and you only want to know whether a file changed at all, a raw hash or your version control system's own object id is simpler and fine.

Have only one fingerprint mechanism per job. We once had two that did the same thing in the same bundle; see [One fingerprint mechanism, not two](../staleness/one-fingerprint-mechanism.md).

## How we know

Measured. The design started as reasoning from what we wanted the fingerprint to detect and from the specification's definition of a meaningful change. The comparison against raw-file hashes above was run once on each of two repositories' full histories. It applies today's normalization rule to every past version, and it weights by today's links, not the links at the time of each commit. "No change of meaning" here means only that the change fell outside the four parts; if a key outside them carries meaning for your readers, some of those modifications were real changes. The share depends on how much bookkeeping your tools write into frontmatter: a bundle whose frontmatter rarely changes will see a smaller gap.

The CRLF part rests on experience rather than this count: a round-trip test on real bundles found that our writer turned CRLF files into LF on every write ([Keep every byte you did not touch](preserve-what-you-did-not-touch.md)).
