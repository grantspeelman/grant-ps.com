---
title: "You built an app with AI in an afternoon. Now where do you host it safely?"
slug: where-do-you-host-it
date: 2026-12-15
description: "Building personal software is cheap now. Hosting it safely isn't."
tags: [ai, selfhosting, tailscale, security]
---

## The short version

Building a personal app with AI now takes an afternoon, but there's nowhere safe for most people to put it. The laptop isn't your phone, and the public internet is no place for your family's data. Humhive is my attempt at a fix: apps live on a private Tailscale network, so only your devices can reach them, and the browser limits what each app can do. In under two weeks it went from an idea to Claude Code deploying an app over MCP that opens on my iPhone. The security layers were proven in spikes but aren't in the running version yet, and a few leaks, like cookies and WebRTC, are still unsolved.

## The longer version

*Building personal software is cheap now. Hosting it safely isn't.*

So I've been building personal HTML tools for myself. I generated one to help me stay on top of my career, and another to help me stay on top of my children's learning. Both are stuck on my laptop, because I wouldn't dare put them on the public internet.

The ideas are endless, and a personal tool now takes an afternoon with an agent. A tracker for your career, a dashboard for your children's learning. You describe it, the assistant builds it, and you download a single HTML file.

Then you hit the question nobody answered for you. Where does it live?

## The gap isn't building, it's hosting

Most people building apps on claude.ai or ChatGPT end up with that one HTML file. They have two options, and neither is good.

Keep it on the laptop, and it's not on your phone, which is where you actually wanted it. Put it on the public internet, and you've exposed your career notes or your children's learning records to drive-by scanning by strangers, for an app only your family will ever open.

Technical people solve this with a home server, a reverse proxy and some care. The people now building the most apps are not technical people. They shouldn't need to know what Docker, GitHub or a terminal is.

There's a second, less obvious problem. A static HTML app doesn't run on the server. It runs in your browser. So the usual answer, sandbox the server, doesn't protect you from an app that quietly sends what you type somewhere else. The protection has to live in the browser too.

## Private by construction

The idea I've been working on is called Humhive: a private, safe home for the apps you build with AI. Drop in an app, open it on your phone, and only your devices can reach it.

It starts with one decision. Apps never go on the public internet. They live on a private network, a Tailscale tailnet, so only devices you've signed in can reach them. That removes the biggest class of risk outright, rather than trying to defend against it.

Then it limits what an app can do once it's inside:

- A strict Content-Security-Policy on every app, so it can't load outside scripts or send data to an outside server.
- A sandboxed frame, which blocks pop-ups, downloads and navigating the page away.
- Libraries an app pulls from a CDN get fetched once, pinned and served locally, so the policy can stay strict.

One principle runs through the design. When a choice trades our effort against the user's, we take on the work. Tailscale is built into the store itself, so the host needs no separate app, and setup is one install plus one sign-in. The goal is that a user meets the word "Tailscale" once, during setup, and never thinks about it again.

## From idea to my phone in under two weeks

I wrote the first brainstorm on 3 December. Here's roughly how it went from there.

**Spikes first.** Before building the store, I tested the risky parts on their own. I collected 15 sample apps built by AI assistants and ran them through the packaging checks. With the policy and sandbox in place, every request, load, pop-up and navigation I tested was blocked in Chromium. The apps also kept opening offline with the host stopped, which matters if the store runs on a laptop that sleeps.

**Then a change of direction.** Drag and drop was going to be the main way in. But the people I'm building for already make their apps with an assistant, so the assistant should be the one to deploy it. The store now ships an MCP server, and the target for the first version is a single request in Claude Code:

```
build me a todo app and put it on my phone
```

Claude builds it, deploys it and replies with a link and a QR code. Scan it, add it to the Home Screen, and it opens full screen with its own name and icon.

**Where it is now.** As of this week, Claude Code deploys an app over MCP, my iPhone opens it over the tailnet, and the store page is tested end to end.

I made some code design decisions up front: the libraries, a hexagonal layout, 100% test coverage, GraphQL and Cucumber. I also planned the work as thin slices, each with a runnable done check, and had agents build each slice behind the CI checks. That way Claude generates code in a shape I'm happy with, and I can focus on the proof of concept.

## What isn't solved

It's early, so here's what I know is missing or doesn't work yet.

The running version doesn't have the security layers yet. The policy, the sandboxed frame and per-app origins were proven in the spikes, and they're deliberately left out of the first working loop. That loop was about getting something real running end to end.

Cookies can leak between apps. `ts.net` is on the Public Suffix List, so every host on a tailnet counts as one site. Apps on their own hostnames can't read each other's saved data, but they can set cookies across the whole tailnet.

A deliberately malicious app could still leak a little data through WebRTC or host-name lookups. The policy stops the obvious routes, not every route.

Most of this was only tested in desktop Chromium. iPhone Safari is still to test.

## The pieces exist, the product doesn't

None of the parts are new. TSLink puts apps on private addresses on a tailnet. Umbrel and CasaOS give home servers an app-store feel. Coolify and Dokploy make self-hosted deploys easy. Docker Sandboxes isolate backend code.

What I couldn't find is one thing that combines them for someone who has never opened a terminal: private by default, checked on the way in, and an icon on their phone at the end.

The code is at [grantspeelman/humhive](https://github.com/grantspeelman/humhive). I'll write again with how the first working version holds up.

If you build apps with AI for yourself or your family, I'd like to know where you put them today. And if you think I've got this wrong, I'd like to hear that too.
