# AGENTS.md

This file provides guidance to AI coding agents when working with code in this repository.

## Project Overview

This is a TypeScript library that provides loop rotation functionality for Three.js spherical controls. It extends `@masatomakino/threejs-spherical-controls` with automated rotation capabilities.

## Development Environment

**This project uses DevContainer for pnpm isolation to protect against supply chain attacks.**

All pnpm commands MUST be executed inside the DevContainer. Do NOT run pnpm or npm commands directly on the host OS.

Port 3456 (the demo-showcase dev server) is published on `127.0.0.1` with a random host port. Read it with `docker port <container> 3456`.

For the configuration and its design rationale, see `.devcontainer/` and `.devcontainer/DESIGN.md`.

Git runs on the host. The container has no git, no credentials, and no signing keys.

### Starting the DevContainer

Each worktree has its own DevContainer. In a new worktree, run this command once before the other commands:

```bash
devcontainer up --workspace-folder .
```

### Running pnpm Commands

Run the scripts of `package.json` with the prefix `devcontainer exec --workspace-folder .`:

```bash
# Example: Running tests
devcontainer exec --workspace-folder . pnpm test

# Example: Starting dev server
devcontainer exec --workspace-folder . pnpm run start:dev
```

### Stopping the DevContainer

```bash
devcontainer stop --workspace-folder .
```

## Git Hooks

The `pre-commit` hook in `.git/hooks/` passes the staged files to `pnpm run pre-commit` (Biome check with `--write`) in the DevContainer of the working tree. It finds the container by its `devcontainer.local_folder` label, and starts the container when it is not running. CI runs the lint and the tests on each PR, so there is no `pre-push` hook.

## Release Operations

For the release workflow, see `.claude/docs/version-release-workflow.md`.
