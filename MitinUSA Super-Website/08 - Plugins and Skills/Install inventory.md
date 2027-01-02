---
type: inventory
status: current
updated: 2027-01-02
---

# Install inventory

**Nothing has been installed on the owner's computer.** Two browsers for testing were installed on the cloud machine on 2027-01-02, with the owner's yes. Update this table on the day anything changes, and only after the owner approves.

| Tool | Where installed | Version | Date | Approved by |
|---|---|---|---|---|
| Firefox, the build made for the test tool | Cloud machine, folder `/root/pw-extra-browsers`, outside the project | 155.0 (build 1543) | 2027-01-02 | The owner: "Install test browsers" |
| WebKit, the engine behind Safari, the build made for the test tool | Same folder | 26.6 (build 2359) | 2027-01-02 | The owner: "Install test browsers" |
| 93 Ubuntu system packages the two browsers need to start | Cloud machine, system folders | Ubuntu 24.04 | 2027-01-02 | Read as part of the same yes; marked as a reading in the decision log |

### About this install

- **Cost:** $0.00. No account, no payment details, no trial, nothing that can charge later.
- **Licenses:** Firefox is open source under the Mozilla Public License 2.0. WebKit is open source under the LGPL and BSD licenses. The 93 packages come from the parts of Ubuntu's archive called "main" and "universe", which hold open-source software only; none comes from "restricted" or "multiverse".
- **Where they came from:** the two browsers from Microsoft's official container registry (the image of the test tool, version 1.63.0, for Ubuntu 24.04). The test tool's usual download address is not among the addresses this machine may reach; the registry is. Each download was checked against the fingerprint the registry publishes, and both matched. The packages came from Ubuntu's own archive.
- **What was left alone:** the browser that came with the machine, and every package already installed (none upgraded, none removed). The project's own files did not change.
- **Size:** about 600 MB for the two browsers, 108 MB for the packages.
- **Not Safari:** WebKit on this machine is the engine Safari is built on, running on Linux. It is a stand-in. Safari itself, on a Mac or an iPhone, is still untested.
- **Temporary:** the cloud machine is replaced from time to time, and then the browsers are gone. Installing them again is covered by the same yes, for the cloud machine only.
- **Limit found on the first try:** Firefox on this machine has no 3D graphics, so it shows the still picture of the can in place of the 3D one. That is the site's planned fallback, not a fault.

## Already present in the cloud session, not installed by us

| Item | Version | Note |
|---|---|---|
| Superpowers (plugin) | 7.1.0 | Active before the project started |
| Deep Research (Anthropic skill) | Not recorded | Active before the project started |
| Node.js | 22.24.0 | Part of the cloud machine |
| Playwright with Chromium | 1.63.0 | Part of the cloud machine |
| Python | 3.13 | Part of the cloud machine |

Sources: [[Claude Code Plugins and Skills (research)]], [[Testing QA SEO Security and Obsidian (research)]], [[3D Pipeline and Tech Stack (research)]].

## Not available

| Item | Status |
|---|---|
| Frontend Design (plugin) | Checked 2026-12-31: it is in the plugin list of the owner's Claude account, but not switched on, so it does not load in the cloud session. The owner can switch it on (Q-A2). Until then its published text is read and followed by hand; round 3 of the design was made that way |
| Impeccable (plugin) | Checked 2026-12-31: it is not in the plugin list of the owner's Claude account. It comes from its author's own collection, which the owner would have to add in the plugin settings (Q-A2). Until then its published text is read and followed by hand; round 3 of the design was made that way |
| Blender | Not installed in the cloud machine; laptop not checked (Q-A1) |
| Obsidian | Laptop not checked (Q-A1) |
