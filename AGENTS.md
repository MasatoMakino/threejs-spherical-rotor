# AGENTS.md

This file provides guidance to AI coding agents when working with code in this repository.

## Project Overview

This is a TypeScript library that provides loop rotation functionality for Three.js spherical controls. It extends `@masatomakino/threejs-spherical-controls` with automated rotation capabilities.

## Development Environment

**This project uses DevContainer for npm isolation to protect against supply chain attacks.**

All npm commands MUST be executed inside the DevContainer. Do NOT run npm commands directly on the host OS.

### Architecture
- Base image: `node:26-bookworm-slim`, pinned by digest
- Non-root user: `node`
- `.git`, `.devcontainer`, `.github`, `.claude`, `.vscode`, `CLAUDE.md`, and `AGENTS.md` are mounted read-only
- `node_modules` lives in a named volume, so the host IDE does not resolve the dependencies
- npm lifecycle scripts do not run on install (`NPM_CONFIG_IGNORE_SCRIPTS=true`)
- A firewall allows outbound traffic only to the npm registry
- Port 3000 (browser-sync) is published on `127.0.0.1` with a random host port. Read it with `docker port <container> 3000`

For the design rationale, see `.devcontainer/DESIGN.md`.

Git runs on the host. The container has no git, no credentials, and no signing keys.

### Starting the DevContainer

Each worktree has its own DevContainer. In a new worktree, run this command once before the other commands:

```bash
devcontainer up --workspace-folder .
```

### Running npm Commands

All npm scripts must be prefixed with `devcontainer exec --workspace-folder .`:

```bash
# Example: Running tests
devcontainer exec --workspace-folder . npm test

# Example: Starting dev server
devcontainer exec --workspace-folder . npm run start:dev
```

### Stopping the DevContainer

```bash
devcontainer stop --workspace-folder .
```

## Key Architecture

The library has two main classes:

- **SphericalRotor** (`src/SphericalRotor.ts`): Core rotation functionality that can rotate the camera in theta (horizontal), phi (vertical), and radius (zoom) dimensions with configurable loops
- **AutoSphericalRotor** (`src/AutoSphericalRotor.ts`): Extends SphericalRotor to automatically start/stop rotation based on user interaction using `@masatomakino/threejs-drag-watcher`

Configuration is handled through:
- **SphericalRotorConfig** (`src/SphericalRotorConfig.ts`): Main configuration interface
- **SphericalRotorConfigUtil** (`src/SphericalRotorConfigUtil.ts`): Utility functions for config initialization and parameter extraction

## Common Development Commands

**IMPORTANT**: All commands below must be executed inside the DevContainer using `devcontainer exec --workspace-folder .` prefix.

### Testing
- `devcontainer exec --workspace-folder . npm test` - Run tests once
- `devcontainer exec --workspace-folder . npm run test:watch` - Run tests in watch mode
- `devcontainer exec --workspace-folder . npm run coverage` - Generate test coverage report

### Building and Development
- `devcontainer exec --workspace-folder . npm run buildTS` - Compile TypeScript to esm/ directory
- `devcontainer exec --workspace-folder . npm run start:dev` - Start development server with file watching (port 3000)
- `devcontainer exec --workspace-folder . npm run build` - Full build including TypeScript compilation, demo, and documentation
- `devcontainer exec --workspace-folder . npm run demo` - Build demo pages

### Code Quality
- `devcontainer exec --workspace-folder . npx biome check --write --no-errors-on-unmatched` - Format and lint code
- `devcontainer exec --workspace-folder . npx biome ci .` - CI mode (used by the CI workflow)
- `devcontainer exec --workspace-folder . npm run typedocs` - Generate API documentation

### Development Server
- `devcontainer exec --workspace-folder . npm run server` - Start BrowserSync server on container port 3000

## Build Output

- **esm/**: Compiled JavaScript modules with TypeScript declarations
- **docs/demo/**: Built demo pages
- **docs/api/**: Generated TypeDoc API documentation

## Dependencies

This library is designed as a plugin for:
- `@masatomakino/threejs-spherical-controls` (peer dependency)
- `@masatomakino/threejs-drag-watcher` (peer dependency for AutoSphericalRotor)
- `three` (peer dependency)

## Testing Framework

Uses Vitest with JSDOM environment for testing Three.js components.

## Git Hooks

The `pre-commit` hook in `.git/hooks/` passes the staged files to `npm run pre-commit` (Biome check with `--write`) in the DevContainer of the working tree. It finds the container by its `devcontainer.local_folder` label, and starts the container when it is not running. CI runs the lint and the tests on each PR, so there is no `pre-push` hook.

## Release Operations

Release operations follow a standardized workflow documented in `.claude/docs/version-release-workflow.md`.

**Key points**:
- Version updates are performed in DevContainer: `devcontainer exec --workspace-folder . npm version [patch|minor|major] --no-git-tag-version --ignore-scripts`
- Git operations (branching, tagging, pushing) are performed on **host OS**
- Quality checks (lint, test, build) are executed in DevContainer before version bump
- Signed tags are created on host OS after PR merge

**Refer to `.claude/docs/version-release-workflow.md` for the complete step-by-step workflow.**