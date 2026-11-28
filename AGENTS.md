# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with code in this repository.

## Project Overview

HIOS (HI Open Systems) web platform - showcases open hardware projects with documentation and engineering workbench tools. Built with Next.js 15 App Router (Edge runtime via OpenNext), React 19, TypeScript strict, Ant Design, and next-intl for internationalization (en, es, de, it).

**AI Context & Internal Notes:** See `docs/ai-context/` for design specs and prompts.

**Navigation & Information Architecture:** Follow `docs/ai-context/navigation-architecture.md` (4 unified pillars: Hardware, Herramientas, Laboratorio, Guías). Register new simulators in `config/lab-catalog.ts` and new guides/courses in `config/guides-catalog.ts` so `/laboratorio`, `/guias`, `/explore`, and `Cmd+K` stay in sync. Radio and measurement pages use the unified OpenHIOS single-column layout and top contextual ribbon rather than an isolated sidebar.

**Visualization & Technical Writing:** Follow `docs/ai-context/viz-and-manual-standards.md` (`lib/viz/` + `components/viz/` for focus-aware zero-idle-cost canvases/WebGL/schematics, and `TeachLayers` 3-layer human-tone prose: Physics → Engineering → Analogies with explicit limits).

**Testing Discipline:** Only add or run tests when genuinely necessary for the change; prioritize code quality, UX/UI, and fast verification (`npx tsc --noEmit`, `npm run lint`, `npm run build`) instead of expanding or repeatedly running large E2E suites.

**Live site:** https://openhios.dev/

## Commands

```bash
npm run dev      # Start development server (localhost:3000)
npm run build    # Production build (sets NEXT_TELEMETRY_DISABLED=1)
npm run lint     # ESLint check
npm run start    # Start production server
```

## Architecture

### Routing Structure
Uses Next.js App Router with locale-based routing via next-intl:
- `app/[locale]/` - All pages are locale-prefixed (en, es, de, it)
- `app/[locale]/projects/[slug]/` - Individual hardware project pages
- `app/[locale]/pinouts/` - Interactive module pinout viewer
- `app/[locale]/print/[slug]/[doc]/` - Printable documentation views

### Key Directories
- `projects/` - Hardware project source files (README.md, pics/, firmware, schematics)
- `lib/projects.ts` - Server-side project data loading from filesystem
- `components/landing/` - Homepage sections (HeroSection, ProductShowcase, ProjectsGrid)
- `components/layout/` - Header, Footer, LocaleSwitcher
- `components/pinouts/` - Interactive module viewer components
- `messages/` - i18n JSON files (en.json, es.json, de.json, it.json)
- `styles/` - globals.css, animations.css, theme.ts (Ant Design config)
- `types/product.ts` - Core TypeScript interfaces

### Data Flow
Projects are loaded at build time from `projects/` directory:
- Each project folder contains README.md (title, description), pics/ (images), and downloadable files
- `lib/projects.ts` reads filesystem and exposes `getProjectBySlug()`, `getAllProjects()`
- Images served from `public/images/{slug}/` and downloads from `public/downloads/{slug}/`

### Internationalization
- next-intl with routing defined in `i18n/routing.ts`
- 4 locales: en (default), es, de, it
- Translations in `messages/*.json`
- Use `setRequestLocale(locale)` in server components

## Local delivery workflow

- Integrate each completed, verified task into local `main`.
- Keep pushes to `main` and deployment for the end-of-day release; do not push or deploy after each task.

## Code Standards

- Local-first: process files and tool inputs in the browser. Reuse self-hosted viewers; never send files or file URLs to third-party viewers.
- No implicit third-party requests (including backend proxies, fonts, telemetry, and embeds). Any necessary external connection must name its destination and data before an explicit user action. Loading a page or an example must not trigger it.

- TypeScript strict mode, no `any` types
- Components max 150 lines, functions max 50 lines
- Separate data fetching from presentation (use custom hooks)
- Ant Design 5.x for UI components
- Husky + lint-staged for pre-commit hooks

## Current Projects

| Slug | Description |
|------|-------------|
| btdac | Bluetooth DAC with ESP32 and PCM5102 |
| pad | ESP32 macro-pad / hardware controller |
| hios-node-ai | Embedded local LLM node companion |
| speaker | WiFi speaker (work in progress) |
