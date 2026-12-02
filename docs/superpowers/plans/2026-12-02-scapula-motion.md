# Scapula Motion Implementation Plan

> **For agentic workers:** Work through the checklist in order; run tests before and after implementation.

**Goal:** Show what the shoulder blade does during arm elevation in the existing Shoulder learning route.

**Architecture:** A self-contained, original posterior SVG with a native range input inside the current shoulder lesson. The existing general-purpose movement model stays unchanged; the new scene has a static fallback, a text explanation and a single in-scene link to the existing exercise.

**Tech Stack:** HTML, CSS, SVG and existing native JS module; no dependencies.

**Spec:** Accepted recommendation: separate colors for humerus and scapula, user-controlled motion, no diagnostic scoring or “correct” angles.

## Constraints and verification

- [ ] Add a failing test for rendered lesson/fallback and synchronized motion.
- [ ] Draw and wire the scene in the existing movement HTML and learning module without changing route mechanics.
- [ ] Verify endpoint geometry, keyboard-native input, progress state, fallback and route destination. Run build, content validation, smoke and the existing test suite.
