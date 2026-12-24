---
title: Can Formal Verification Improve Agentic Software Development?
description: >-
  An experimental investigation into Lean 4 as a means of improving logical
  reasoning, discovering software defects and establishing reusable correctness
  guarantees in agentic development.
draft: false
published: 2026-12-24
updated: 2026-12-24
eventDate: 2026-12-24
language: en
tags:
  - lean 4
  - agentic development
  - experimenting
cover: /media/experiment-driven-development-with-agents.webp
coverAlt: agentic team
---
One recurring problem I encounter when developing software with AI agents is not their ability to produce working code, but their ability to reason consistently about the functionality as a whole. Individual components may work correctly while the logical relationships between them remain incomplete. Missing state transitions, unresolved workflows and inconsistent assumptions often become apparent only after deployment.

This has led me to explore Lean 4, a programming language and interactive theorem prover that enables mathematical verification of software properties.

Rather than introducing formal verification indiscriminately, I am conducting three experiments across two of my projects:

- **Formalization as an agent skill.** Developing a reusable methodology that requires agents to formalize relevant functionality before implementing, extending or reviewing it. Its effectiveness will be evaluated against a known defect withheld from the agents.
- **Discovery of existing defects.** Investigating whether formal reasoning can expose previously unidentified logical inconsistencies within AI-Team, my agent orchestration system.
- **Verified research foundations.** Exploring temporal integrity, data transformations and backtesting mathematics in Flow Markets, with the intention of establishing reusable guarantees before further development.

The distinction between conventional testing and formal verification is central to this exploration. Testing examines selected execution scenarios; formal verification can establish that a specified property holds across all valid inputs or execution sequences within a defined model.

I am particularly interested in whether formalization itself improves agent reasoning, independently of the resulting mathematical proofs, and whether reusable verification practices can prevent entire classes of defects from recurring.

The objective is not to maximize the amount of formally verified code. It is to identify where mathematical certainty provides meaningful engineering value, where conventional testing remains sufficient, and whether formal verification can become a practical part of agentic software development.

The experiments are currently at the design stage. Their outcomes, including negative or inconclusive results, will inform further adoption.