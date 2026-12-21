# Transcripts

Collected 2026-12-21 15:43 - 1 of 1 links worked.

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
- **Transcript source:** whisper medium (CPU) (language: en)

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
[00:17] And every API is different, with different logins,
[00:20] different formats, and different errors.
[00:22] That works when the caller is a person writing code.
[00:24] But now, the caller is an AI agent.
[00:27] And an agent can't sit down and read the docs before it starts.
[00:29] It has to figure out, while it's running,
[00:31] what it can do and how to do it.
[00:33] Then there's the scale problem.
[00:34] Say you have three AI apps and eight tools.
[00:37] Your email, calendar, finance app, CRM,
[00:39] Slack, GitHub, your database, and your files.
[00:42] Without a standard, every app needs its own connector for every tool.
[00:45] That's three times eight, 24 integrations.
[00:48] And one integration isn't one line of code.
[00:50] Someone has to read that tool's docs,
[00:52] set up the login and keep it from expiring,
[00:54] map their fields onto yours so their amount in cents becomes your price,
[00:58] page through the results, stay under the rate limits,
[01:00] retry when a call fails, handle every kind of error,
[01:02] and fix it all again whenever the API changes.
[01:05] That's pages of code for each one of the 24.
[01:08] With one shared standard, each app speaks it once,
[01:10] and each tool speaks it once.
[01:12] Three plus eight, that's 11.
[01:14] The work doesn't vanish.
[01:15] It's done once, by the people who know that tool.
[01:17] And on your side, connecting it is just adding a link.
[01:20] Think of it like USB-C for AI.
[01:22] That standard is MCP, the Model Context Protocol.
[01:25] Anthropic released it in November 2024,
[01:27] and in December 2025,
[01:28] donated it to the Linux Foundation's new Agentic AI Foundation.
[01:32] There are three roles.
[01:33] The host is the AI app,
[01:35] the client is the connection inside it,
[01:36] and the server is the program that offers the tools.
[01:39] They talk in JSON RPC 2.0,
[01:41] over standard IO for local servers,
[01:43] and streamable HTTP for remote ones.
[01:45] Now the real difference, discovery.
[01:47] The client asks the server what it has,
[01:49] with a tools list request.
[01:51] Each tool comes back with a name, a description,
[01:53] and an input schema.
[01:54] So the model reads, at runtime,
[01:56] what every endpoint does and what it needs,
[01:58] picks the right tool,
[01:59] and fills in the arguments itself.
[02:01] If the tools change, the server tells the client.
[02:03] With a normal API,
[02:05] a developer reads all that at build time,
[02:07] and hardcodes the calls.
[02:08] MCP also gives you three building blocks.
[02:11] Tools, actions the model can run,
[02:13] resources, data it can read,
[02:14] and prompts, reusable templates.
[02:17] Now the honest part, because MCP isn't magic.
[02:20] Most MCP servers wrap an existing API,
[02:22] often only part of it.
[02:24] Every tool's description sits in the model's context.
[02:26] So connecting too many servers burns tokens.
[02:29] And you still need security,
[02:30] so people can approve or deny each call.
[02:32] So if you're building a fixed workflow with one service,
[02:35] just call the API.
[02:36] Use MCP when an AI needs to find
[02:39] and combine many tools on its own.
[02:41] Quick cheat sheet.
[02:41] APIs are for developers.
[02:43] MCP is for AI agents.
[02:45] And MCP usually calls an API underneath.
[02:48] Follow for more.
