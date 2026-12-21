---
type: Practice
title: "OKF source of truth: when you move it into a bundle, take the key and the network out of the callers"
description: "What changes when you move a source of truth from a hosted note service into an OKF bundle. We moved persona pages and about 120 source notes in one commit; the callers now read files only, the container lost one of its four secrets, and the old copy stayed, marked as the stale side if the two differ."
tags: [adoption, migration, source-of-truth]
x-okfbp-nav-title: "Move a source of truth into the bundle"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF source of truth: when you move it into a bundle, take the key and the network out of the callers

Copying pages out of a hosted service is half of the move. The other half is changing what reads them. Point every caller at the files, remove the credential and the service identifiers the callers needed, and say in writing that the old copy is now the stale side. Leave the deletion of the old copy to its owner.

## What happened

A chat bot and a small script built reference answers from persona pages and from a database of source notes. All of it lived in a hosted note-taking service. Each call needed an API key and a network round trip, and the key had to be mounted into the bot's container.

We moved the content into a bundle in one commit. It touched about 160 files and added about 6,500 lines. The decision record gave the counts, about 120 source notes and 4 persona pages, and we recounted both in the bundle. The same commit also changed the callers:

- **The script reads files only.** Its header now says that the source of truth is the files and that the service is not used.
- **The container gets the directory, read-only, and loses the secret.** The bot used to get four secret files, one at a time. After the commit it got three. It got the bundle's directory with a read-only mount in place of the fourth.
- **The service identifiers left the configuration.** The page ID and the database ID of the old copy were deleted from the shared settings file, and the list of paths an agent may read gained the bundle's directory in place of the secret file.

## What we did

The mount change, in a made-up compose file:

```yaml
services:
  chat-bot:
    volumes:
      # before: the key for the hosted service, mounted as a single file
      # - ./secrets/notes-service.json:/app/secrets/notes-service.json:ro
      # after: the bundle's directory, read-only
      - ./personas:/app/personas:ro
```

The decision record for the move has four parts that you can copy:

1. **Callers read files, not the service.** No key, no API, no network in the read path.
2. **The container sees the directory read-only and loses the secret it no longer needs**, in the same commit as the move.
3. **The old copy stays, marked.** The record says: "the moved text is a copy of the hosted pages; if they differ, the hosted pages are out of date." We did not delete the old pages. Deleting them is a separate step, and it belongs to the person who owns the service.
4. **The side effect is written down before it happens.** A mount change takes effect only when the container is recreated, and until then calls fail. The record says so, so that the first failure is not a surprise.

## Why we moved, and what it cost

Our reasons, written in the decision record, are reasoned and not measured:

- **Callers that need no key and no network are easier to check**, and a test can run them.
- **The container receives less.** One secret fewer was handed to it.
- **The content was long Markdown.** The old route walked the service's blocks through its API and turned them back into text. A file needs no such step.
- **One place fewer holds third-party text.**

Costs and cautions:

- **The change in the container takes effect only when it is recreated.** Until then every call fails, because the directory is not visible yet. We wrote this in the record in advance.
- **The callers must change in the same commit as the content.** If only the text moves, the callers keep their key and the network, and two copies exist with nothing to say which one is in charge. See [Declare which side gets fixed](../trust/declare-which-side-gets-fixed.md).
- **The old side is not yours to delete.** We said that it is stale and left the deletion to its owner. Until then the two copies exist, and a reader who finds the old one may trust it.

This is not the same as [moving documents out of a public repository](moving-documents-out-of-a-public-repository.md), which is about where the documents may live. Here the question is what the callers need once the documents are files.

## How we know

Measured. One commit made the move, and we read its diff: the mount, the settings file and the decision record. We recounted the notes and persona pages against the bundle. The secret count, four to three, is in a comment that the same diff changed.

Later we checked the callers on both sides of that commit. In the 8 caller files the commit touched, the hosted service was named on 33 lines in 5 files before, and on 2 comment lines in 1 file after, both saying it is no longer used. Then we checked out each side into a temporary folder and ran the caller that returns a persona page 5 times: once for the list and once per person. Each run had no network and no environment variables, so no key was reachable. Before the move it failed 5 of 5 times with an API error; after the move it returned the page 5 of 5 times.

We did not measure whether the callers became easier to test, whether the change in permissions made anything safer, or how often calls failed after the move. We also did not check when the hosted copy was last used, so we do not say that nobody read it.
