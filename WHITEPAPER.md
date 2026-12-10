<!-- starter:project -->
# yogurt

ships with live cultures
<!-- /starter:project -->

This document is Yogurt's permanent North Star. Design directions, token architectures, stylesheets, and component specifications live under `DESIGN.md` and `docs/` and evolve as craft and technology advance; every one of them is audited against the premise, laws, and refusals declared here.

---

## 1. The Premise

Design systems routinely fail in two predictable ways: either static design galleries that drift out of sync with shipped code, or sprawling consumer widget kits built for passive clicking that break down when autonomous agents and high-density operational software demand honest state, keyboard precision, and calm visual restraint.

When every product reinvents its own controls, palettes, focus behavior, and feedback language, users re-learn basic interactions on every screen while human engineers and coding agents guess at styling and semantics from scratch.

---

## 2. Thesis: What Yogurt Is

**Yogurt is OpenBoa's single living design system, UI runtime, and brand craft canon.**

It owns the shared source of truth for how OpenBoa looks, speaks, moves, and responds—compiled into design tokens, layered stylesheets, accessible React primitives, agent-native interface patterns, original artwork, and machine-readable catalogs shared identically across web applications and desktop WebViews. Yogurt owns shared presentation and interaction contracts; each independent product keeps its own authority, permissions, data truth, and release cadence.

---

## 3. Target, Endgame & First Proof

- **Who this is for & the felt human moment:** Designers, engineers, autonomous coding agents, and the people using OpenBoa products every day. Opening any OpenBoa surface should feel like picking up a finely machined instrument—immediately legible, quiet until needed, physically responsive in motion yet still at rest, and radically honest about what is known, pending, uncertain, or failed.
- **3–10 year endgame:** One unmistakable, precision-crafted OpenBoa sensibility shared across every web, desktop, and agent-composed surface—evolving cleanly from a single source of truth even as visual eras, renderers, and host frameworks turn over.
- **0→1 first proof:** Powering OpenBoa's live production applications and Yogurt's own hosted guide from the exact same installed package, token pipeline, and browser-verified interaction contracts with zero drift between specification and shipped UI.

---

## 4. Core Product Laws

Every downstream specification, token, stylesheet, and component change in Yogurt is audited against five non-negotiable laws:

1. **One Authoritative Source, Zero Drift:** Palette primitives, semantic roles, motion curves, original artwork, and shared controls originate in one editable source; generated CSS, multi-target tokens, registries, and guides are strictly derived and mechanically verified.
2. **Radical Honesty Over Decorative Polish:** Never celebrate an unconfirmed action, coerce missing or stale data into reassuring zeros, obscure consequences behind vague controls, or substitute ornament for clear hierarchy.
3. **Precision Instrument Craft:** Protect human attention through quiet restraint, calibrated contrast, responsive motion that settles cleanly at zero idle cost, and accessibility across keyboard, pointer, touch, and assistive technology by default.
4. **Presentation Owns Interaction; Hosts Own Truth:** Yogurt owns state presentation, focus management, keyboard navigation, and accessible announcements; consuming products exclusively own permissions, routing, persistence, and irreversible effects.
5. **Coherent Above, Composable Beneath:** Deliver an unmistakable, unified experience at the surface while exposing minimal, side-effect-free, standards-aligned seams (tokens, layered CSS, typed primitives, machine-readable catalogs) that attach cleanly to any host.

---

## 5. Explicit Non-Goals (The Structural "No")

To keep its core extraordinary, Yogurt explicitly refuses to become:

- **A static style guide or screenshot museum detached from running interactive code.**
- **An application framework, data store, router, or authorization layer**—never owning product state, permissions, or business effects.
- **A kitchen-sink showcase of novelty widgets, mode toggles, or decorative bloat**—every public component ID must earn its place through real product use.
- **A forced aesthetic override over intentionally independent visual worlds** (such as standalone pixel-art game clients) or a closed, vendor-locked styling monolith.

---

## 6. What Endures vs. What Swaps

- **Endures (slow durable truth):** OpenBoa's brand identity, radical honesty in state and feedback, keyboard and accessibility invariants, single-source token discipline, host-authority separation, and backward-compatible public contract governance.
- **Swaps (fast-expiring layers):** Specific visual material eras, CSS/GPU rendering techniques, underlying headless behavior engines, build bundlers, and outer host adapters—kept cleanly replaceable behind Yogurt's token and component seams so the system can upgrade or self-cannibalize cleanly as craft and platforms evolve.
