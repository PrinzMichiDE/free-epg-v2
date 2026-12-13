# FreeEPG — Agent Rules & Skill Enforcement

> **Mandatory**: All AI agents working on this repository MUST follow these rules and use the specified skills.

---

## 🎯 Enforced Skills

The following OpenCode skills are **required** and must be loaded before performing relevant tasks:

| Skill | When to Use | Load Command |
|-------|-------------|--------------|
| `react-best-practices` | Any React/Next.js component changes | `skill react-best-practices` |
| `building-accessible-interfaces` | UI components, forms, modals, menus, custom controls | `skill building-accessible-interfaces` |
| `frontend-design` | New UI, visual changes, design decisions | `skill frontend-design` |
| `reviewing-interface-quality` | UI reviews, polish, before shipping | `skill reviewing-interface-quality` |
| `prisma-client-api` | Database queries, schema changes, migrations | `skill prisma-client-api` |
| `supabase-postgres-best-practices` | Schema design, migrations, RLS, indexes, performance | `skill supabase-postgres-best-practices` |
| `evolving-apis-and-schemas` | API changes, breaking changes, versioning | `skill evolving-apis-and-schemas` |
| `reviewing-security` | Auth, secrets, input validation, new endpoints | `skill reviewing-security` |
| `code-review` | PR reviews, branch reviews | `skill code-review` |
| `test-driven-development` | New features, bug fixes | `skill test-driven-development` |
| `systematic-debugging` | Bug investigation, test failures | `skill systematic-debugging` |
| `verifying-before-completion` | Before claiming done, before commits/PRs | `skill verifying-before-completion` |
| `writing-plans` | Multi-step tasks, features, refactors | `skill writing-plans` |
| `codebase-design` | Module design, interfaces, deep modules | `skill codebase-design` |
| `investigating-performance` | Slow queries, high latency, bundle size | `skill investigating-performance` |
| `web-perf` | Core Web Vitals, Lighthouse, loading performance | `skill web-perf` |
| `break-ui` | Stress-testing components with worst-case data | `skill break-ui` |
| `emil-design-eng` | Component polish, interactions, animations | `skill emil-design-eng` |

---

## 📋 Mandatory Workflows

### 1. Before Starting Any Task
```bash
# ALWAYS read AGENTS.md first
# Load required skills based on task type
skill <relevant-skill-name>
```

### 2. For New Features / Multi-Step Tasks
1. Load `writing-plans` skill
2. Create a plan (saved to `.opencode/plan/` or via `openchamber_knowledge`)
3. Load `test-driven-development` skill
4. Write tests FIRST
5. Implement
6. Load `verifying-before-completion` skill
7. Run verification commands

### 3. For React/UI Changes
1. Load `react-best-practices` + `building-accessible-interfaces` + `frontend-design`
2. Implement with accessibility from the start
3. Load `reviewing-interface-quality` + `break-ui` for review
4. Test with worst-case data (long names, missing fields, RTL, etc.)

### 4. For Database / Prisma Changes
1. Load `prisma-client-api` + `supabase-postgres-best-practices`
2. Follow Supabase Postgres best practices (indexes, RLS, migrations)
3. Load `evolving-apis-and-schemas` if API contracts change
4. Run migrations locally, verify

### 5. For API Changes
1. Load `evolving-apis-and-schemas` + `reviewing-security`
2. Check backward compatibility
3. Update OpenAPI specs / types
4. Load `code-review` for review

### 6. For Bug Fixes
1. Load `systematic-debugging`
2. Reproduce, isolate, hypothesize, test, fix
2. Load `test-driven-development` — add regression test
3. Load `verifying-before-completion` — verify fix works

### 7. Before Commits / PRs
1. Load `verifying-before-completion`
2. Run: `npm run lint && npm run typecheck && npm run test`
3. Load `code-review` — self-review changes
4. Only then commit/PR

---

## 🚫 Forbidden Patterns

| Pattern | Reason | Enforced By |
|---------|--------|-------------|
| Skipping skills for relevant tasks | Quality, consistency | All agents |
| Committing without `verifying-before-completion` | Broken code in main | CI + agent rule |
| Writing implementation before tests (for new features) | TDD discipline | `test-driven-development` |
| Direct DOM manipulation in React | React best practices | `react-best-practices` |
| Missing accessibility attributes | WCAG compliance | `building-accessible-interfaces` |
| Raw SQL without Prisma/parameterization | SQL injection risk | `reviewing-security`, `prisma-client-api` |
| Breaking API changes without versioning/deprecation | Client breakage | `evolving-apis-and-schemas` |
| Shipping UI without `reviewing-interface-quality` + `break-ui` | Polish, edge cases | `reviewing-interface-quality` |

---

## 🔧 Skill Loading Reference

```bash
# Load a single skill
skill react-best-practices

# Load multiple (run sequentially)
skill systematic-debugging
skill test-driven-development
skill verifying-before-completion

# Check available skills
# (shown in OpenCode UI or via skill tool)
```

---

## 📁 Project Skill Config

Project-specific skill configuration: `.opencode/skill/manifest.json`

This file defines:
- Enabled skills for this project
- Task-to-skill mapping rules
- Enforcement settings

---

## ✅ Verification Checklist (Pre-Commit)

- [ ] All relevant skills loaded and followed
- [ ] `npm run lint` passes
- [ ] `npm run typecheck` passes
- [ ] `npm run test` passes
- [ ] `npm run build` passes
- [ ] Self code review done (`code-review` skill)
- [ ] Accessibility verified (`building-accessible-interfaces`)
- [ ] Security reviewed if applicable (`reviewing-security`)
- [ ] Performance considered if applicable (`investigating-performance`)
- [ ] UI stress-tested with worst-case data (`break-ui`)

---

## 🚫 Anti-AI-Slop Rules (enforced)

> Audit before shipping UI: load `reviewing-interface-quality`, `break-ui`, `frontend-design`.
> If 5+ tells accumulate on one page, rework — do not ship.

**Forbidden tells** (each alone is a finding, together they are slop):

| Tell | Rule |
|------|------|
| ALL-CAPS eyebrow/kicker above every heading | Headings stand alone; sentence-case labels only where they carry info |
| Middle-dot / slash meta lines repeating stats below | State each fact once |
| `→` / ArrowRight appended to links | Link text names the destination; underline on hover is enough |
| `01/02/03` numbering | Only for real sequences (e.g. how-it-works steps as an `<ol>`) |
| Icon-in-a-box on every card | Icons sparingly (Design.md); number leads in stats, icon does not |
| Identical rounded SaaS-card kit for everything | Editorial rule: borders + type hierarchy; cards only for discrete items (country/feed) |
| Gradient glow / grid overlay / blur blobs / gradient hairlines | Decoration must serve the subject (TV/programme data), not fill space |
| Marquee ticker, fake browser dots, fake signal bars, ping dots | No fake chrome, no decorative animation loops |
| Fade-slide-up reveal on every section | Motion only answers user action; respect `prefers-reduced-motion` |
| Hover lift/border-shift on non-clickable cards | Hover implies clickability — only interactive elements get it |
| Arbitrary values (`text-[11px]`, `text-[10px]`, `gap-[3px]`, `h-8 min-h-[44px]` conflicts) | Use the token/type scale; text ≥ 12px; one height mechanism per element |
| Hardcoded copy in components | All user-visible strings via `t()` keys (de + en at minimum, all locales for TS) |
| Dead utilities/tokens defined but unused | Delete; tokens exist to be used |
| Decorative copy-only panels | A panel showing a URL must offer copy/open (see `XmlUrlBox`, hero `QuickStartPanel`) |

**Check before merge:** `grep -rn "uppercase tracking" apps/web/src` justified per hit ·
no `Sparkles` icons · no `transition-all` · no new arbitrary px text sizes.

---

## 📝 Notes

- **Skills are not optional** — they encode project standards and best practices
- **AGENTS.md is the source of truth** for agent behavior in this repo
- **Update this file** when adding new skills or changing workflows
- **Human reviewers** should also verify skill compliance in PRs

---

*Generated for FreeEPG — enforce consistently across all agents and contributors.*