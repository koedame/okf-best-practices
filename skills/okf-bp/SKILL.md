---
name: okf-bp
description: Short name for the okf-best-practices skill, for people to type. It has no instructions of its own.
disable-model-invocation: true
license: Apache-2.0
---

Load the `okf-best-practices` skill and follow it for the user's request, including anything typed after the name of
this skill. In Claude Code, call the Skill tool with `koedame:okf-best-practices`, or with `okf-best-practices` if the
skill was copied by hand. In an agent without a skill tool, read `SKILL.md` in the `okf-best-practices` directory next to
this one.

If `okf-best-practices` is not installed, say so and stop.
