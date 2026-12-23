# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The instructions of this repository are in `AGENTS.md`, which applies in full:

@AGENTS.md

## Claude Code specifics

- The corpus repository, `mva-documents`, is private; its scripts (`scripts/sync_rag.py`,
  `scripts/publish_site.py`, `scripts/site_questions.py`) are the clients of the function `admin`.
  Read them before changing an operation of that function.
