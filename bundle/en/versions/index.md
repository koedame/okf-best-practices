# Versions

OKF is not at 1.0 and has broken compatibility between minor versions. These pages cover what changed, how tools keep up, and how to upgrade safely.

* [Four breaking changes in two upgrades](four-breaking-changes-in-two-upgrades.md) - From v0.1 to v0.3, the OKF specification made four breaking changes, two in each upgrade. Before 1.0 that is allowed, so keep frontmatter to the keys that have stayed stable and pin the version you target.
* [Most OKF tools lag the current specification version](tools-lag-the-spec.md) - When we surveyed about 40 OKF tools about ten days after v0.3 dropped its draft label, most validators, servers and libraries still targeted v0.2. Before pointing a tool at your bundle, check which version it reads and writes.
* [Take a new tool version only if it passes on your own bundle](gate-upgrades-on-your-own-bundle.md) - A documentation tool we depend on sometimes ships several versions in a day. An automated job installs a new version only after the tool's own tests pass and its checker reports no new errors on our main bundle, so a small bundle outside that check took 106 upgrades while carrying an error.
* [Version numbers written in prose go stale when you upgrade](version-mentions-in-prose.md) - When we moved a bundle from OKF v0.2 to v0.3, a page still said in its text that the documents used v0.2. Search the prose for version mentions in the same change that raises okf_version.
