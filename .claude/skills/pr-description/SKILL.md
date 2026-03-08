---
name: pr-description
description: Writes pull requests descriptions Use when creating a PR, writing a PR, or when user asks to summarize changes of a PR.
---

When writing a PR Description:
1. Run `git diff main...HEAD` to see all changes on this branch
2. Write a description following this format:

## What
One sentence explaining what the PR does.

## Why
Brief context on why this change is needed.

## Changes
Bullet points of specific changes made
Group related changes together
Highlight any files deleted or renamed.
