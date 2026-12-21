# Transcripts

Collected 2026-12-21 15:45 - 1 of 1 links worked.

| # | Platform | Title | Status |
|---|---|---|---|
| 1 | instagram | Video by khalidxah | ok |

---

# 01. Video by khalidxah

- **Platform:** instagram
- **Link:** https://www.instagram.com/reel/Df7YZozvdQw/
- **Creator:** Khalid Ahmed
- **Posted:** 2026-11-19
- **Likes:** 19,993
- **Comments:** 101
- **Transcript source:** whisper large-v3-turbo (CPU) (language: en)

## Caption / description

Why do we need MCP if we already have APIs?

MCP doesn’t replace APIs, it sits on top of them.

3 AI apps and 8 tools without a standard is 24 integrations. With MCP it’s 11, and connecting one is just adding a link.

The AI asks the server what tools it has at runtime, instead of a developer hard-coding every call.

Building one fixed workflow? Just call the API. Follow for more.

## Scenes (1 shots, frame = start of each shot)

![contact sheet](frames/01_instagram/contact_sheet.jpg)

| # | Time | Frame | Said during this shot |
|---|---|---|---|
| 1 | 00:00.0 | [scene_01_at_00m00.0s.jpg](frames/01_instagram/scene_01_at_00m00.0s.jpg) | Why do we need MCP if we already have APIs? Short answer, MCP doesn't replace APIs. It sits on top of them. And once you see why, you'll never mix them up again. Start with APIs. An API is built for a developer. You read the docs, learn the endpoints, handle the login, and write ... |

## Transcript

[00:00] Why do we need MCP if we already have APIs?
[00:03] Short answer, MCP doesn't replace APIs.
[00:06] It sits on top of them.
[00:07] And once you see why, you'll never mix them up again.
[00:09] Start with APIs.
[00:11] An API is built for a developer.
[00:13] You read the docs, learn the endpoints, handle the login,
[00:15] and write code that calls exactly what you need.
[00:18] And every API is different, with different logins,
[00:20] different formats, and different errors.
[00:22] That works when the caller is a person writing code.
[00:25] But now the caller is an AI agent.
[00:26] And an agent can't sit down and read the docs before it starts.
[00:30] It has to figure out, while it's running, what it can do, and how to do it.
[00:33] Then there's the scale problem.
[00:35] Say you have three AI apps and eight tools.
[00:37] Your email, calendar, finance app, CRM, Slack, GitHub, your database, and your files.
[00:42] Without a standard, every app needs its own connector for every tool.
[00:45] That's three times eight.
[00:46] 24 integrations.
[00:48] And one integration isn't one line of code.
[00:50] Someone has to read that tool's docs, set up the login and keep it from expiring,
[00:54] map their fields onto yours so their amount in cents becomes your price,
[00:57] page through the results, stay under the rate limits, retry when a call fails,
[01:01] handle every kind of error, and fix it all again whenever the API changes.
[01:05] That's pages of code for each one of the 24.
[01:08] With one shared standard, each app speaks it once, and each tool speaks it once.
[01:12] Three plus eight.
[01:13] That's 11.
[01:14] The work doesn't vanish.
[01:15] It's done once by the people who know that tool.
[01:17] And on your side, connecting it is just adding a link.
[01:20] Think of it like USB-C for AI.
[01:22] That standard is MCP, the Model Context Protocol.
[01:25] Anthropic released it in November 2024, and in December 2025 donated it to the Linux Foundation's
[01:30] new Agentic AI Foundation.
[01:32] There are three roles.
[01:33] The host is the AI app, the client is the connection inside it, and the server is the
[01:37] program that offers the tools.
[01:39] They talk in JSON RPC 2.0 over standard IO for local servers and streamable HTTP for remote
[01:45] ones.
[01:45] Now the real difference.
[01:47] Discovery.
[01:47] The client asks the server what it has, with a tools list request.
[01:51] Each tool comes back with a name, a description, and an input schema.
[01:54] So the model reads, at runtime, what every endpoint does and what it needs, picks the
[01:59] right tool, and fills in the arguments itself.
[02:01] If the tools change, the server tells the client.
[02:04] With a normal API, a developer reads all that at build time and hardcodes the calls.
[02:08] MCP also gives you three building blocks.
[02:11] Tools, actions the model can run, resources, data it can read, and prompts, reusable templates.
[02:17] Now the honest part, because MCP isn't magic.
[02:20] Most MCP servers wrap an existing API, often only part of it.
[02:23] Every tool's description sits in the model's context.
[02:26] So connecting too many servers burns tokens.
[02:29] And you still need security, so people can approve or deny each call.
[02:33] So if you're building a fixed workflow with one service, just call the API.
[02:36] Use MCP when an AI needs to find and combine many tools on its own.
[02:41] Quick cheat sheet.
[02:42] APIs are for developers.
[02:43] MCP is for AI agents.
[02:45] And MCP usually calls an API underneath.
[02:48] Follow for more.
