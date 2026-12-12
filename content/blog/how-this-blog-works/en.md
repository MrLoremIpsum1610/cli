---
title: "How This File-Based Blog Works"
summary: "A brief overview of the folder-based Markdown structure, frontmatter validation, and database-free publishing workflow."
date: "2026-12-12"
category: "guides"
cover: "/blog/how-this-blog-works.svg"
tags:
  - "Sample"
  - "Markdown"
featured: true
draft: false
---

This blog is structured to stay portable, version-controlled, and free of database setup. Rather than storing posts in database tables, every article lives as plain Markdown files inside `content/blog`.

## Adding Files Means Publishing

Each post has its own slug directory containing `fa.md`, `en.md`, or both. Publishing a new article or revising an existing one only requires editing a Markdown file and committing it to the repository.

### Language Pairing and Drafts

Posts can exist in a single language or both languages under the same slug. While drafting a post, setting `draft: true` keeps it hidden in production builds while still allowing local review.

## Pre-Build Frontmatter Validation

Before the application builds, the `check:blog` script reads `categories.json` and every published or draft Markdown file to catch structural issues early.

### What Gets Checked

- Required frontmatter keys (`title`, `summary`, `date`, `category`, `tags`) and valid `YYYY-MM-DD` date strings
- Valid category IDs matching `categories.json` and between 1 and 4 tags per post
- Body hygiene rules: no `# H1` headings inside Markdown bodies and no headings inside blockquotes
- At most one published article with `featured: true` per language

## Zero Database Dependency

Because categories live in a single JSON file and posts are standard YAML frontmatter plus Markdown, the entire blog module can move between projects without schema migrations or external CMS services.
