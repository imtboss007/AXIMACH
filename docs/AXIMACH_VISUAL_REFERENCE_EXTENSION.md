# AXIMACH — Permanent Visual Reference Extension
**Owner-supplied reference capture:** 11 December 2026  
**Target:** Existing AXIMACH repository and active PR #34 branch  
**Authority:** Additive companion to `MASTER_UI_UX_VFX_MOTION_CREATIVE_ENGINEERING_SPEC.md`. It does not replace, narrow or silently amend Sections 1–18 of that master specification.

This file permanently records the additional visual references supplied in the owner's five screenshots and the explicit navigation/effect vocabulary extracted from them. The source images are reference evidence, not proof that every pattern is implemented in AXIMACH.

## 1. Services-section / studio website references

The first screenshot is titled **“10 services sections that don’t feel like AI slop”** and lists these ten references. Preserve the names and order:

1. Graphic Hunters
2. Grail
3. Vooban
4. OH Architecture
5. DHK Architects
6. United Carriers
7. Kaleida
8. Paris by Emily
9. Estrela Studio
10. Griflan

### Website identity and verification register

| Screenshot name | Candidate official site | Evidence / status | Review focus |
|---|---|---|---|
| Graphic Hunters | https://graphichunters.com | Candidate identified from a studio project page linking to the live site; verify the live site and current service presentation before adopting patterns. | Service hierarchy, brand expression, visual storytelling, case-study structure. |
| Grail | **Unresolved — do not guess** | “Grail” is ambiguous: web discovery surfaced multiple unrelated organisations using this name. The screenshot contains no URL or distinguishing identity. | Await exact target URL or identity; keep the name in the register without substituting another Grail. |
| Vooban | https://vooban.com/en | Official site and Services content located. | Service taxonomy, capability groupings, case studies connected to measurable business outcomes. |
| OH Architecture | https://www.oharchitecture.com.au | Official architecture site located; the screenshot does not itself identify region or URL. | Project-led service storytelling, process stages, typography, restrained layouts and trust signals. |
| DHK Architects | https://www.dhk.co.za | Official dhk Architects site located; the screenshot does not identify geography, so confirm this is the intended DHK before a detailed reference audit. | Services presentation, project portfolio, studio narrative, responsive navigation. |
| United Carriers | https://unitedcarriers.com | Official company site located; additional design references describe its typographic, 3D and scroll-led logistics narrative. | Service storytelling, full-screen navigation, 3D narrative, motion, proof points and clear contact path. |
| Kaleida | https://www.wearekaleida.com | Official experiential / holographic company site located. | Immersive work presentation, experiential media, impact framing, visual proof. |
| Paris by Emily | https://www.parisbyemily.com | Official travel brand site located. | Editorial/serif typography, visual-led experience categories, card/list transitions and booking clarity. |
| Estrela Studio | https://estrela.studio | Official digital design studio and Services page located. | Structured service families, UX/UI/design-system and motion-design grouping, editorial case studies. |
| Griflan | https://griflan.com | Official creative agency site located. | Branding/digital/motion service grouping, outcome-led proof, client testimonials and portfolio hierarchy. |

**Verification rule:** The above is a reference register, not a blanket claim that every screenshot target was conclusively identified. Grail remains unresolved; OH Architecture and DHK Architects require identity confirmation because those names can refer to more than one organisation. Revisit official pages directly before recording detailed interaction observations, screenshots or source-specific implementation decisions.

### Anti-template review criteria

When reviewing these sites, extract concrete, attributable techniques rather than copying a generic “agency website” template:

- A distinct creative direction appropriate to the organisation and its work.
- Service categories with clear naming, grouping and hierarchy.
- Specific outcomes, proof, real project imagery and credible client context where available.
- Original typography and composition rather than generic AI-generated layouts.
- A clear route from service discovery to case study, contact or conversion.
- Deliberate interaction and motion that support comprehension.
- Responsive behaviour and mobile navigation that remain usable.
- Meaningful content density; avoid ornamental sections that add no decision value.

Record the exact page URL, section, capture date, observed behaviour, accessibility/performance implications and AXIMACH adaptation decision. Do not copy protected assets or source code without licence review.

## 2. Ten navigation patterns from the second and third screenshots

The screenshots titled **“10 navigations that don’t feel like AI slop”** contain the same ten patterns. Preserve all ten:

1. Morphing navigation
2. Top morphing navigation
3. Layered drawer
4. Right side drawer
5. Bottom morphing navigation
6. Serif side drawer
7. Diagonal full screen
8. Minimal top morph
9. Page drop navigation
10. Push-down drawer

### AXIMACH evaluation and placement

These are navigation patterns to evaluate as variants in the existing navigation/interaction system, not ten simultaneous navigation systems.

| Pattern | Appropriate AXIMACH evaluation target | Guardrail |
|---|---|---|
| Morphing navigation | Existing navigation control changes between compact, expanded and active states. | Preserve clear state, label and focus semantics. |
| Top morphing navigation | Header-level navigation expands or morphs from a compact trigger. | Do not consume operational workspace height unnecessarily. |
| Layered drawer | Secondary navigation, filters or nested contextual actions. | Limit nesting; provide back, close and escape behaviour. |
| Right side drawer | Record inspector, operation detail or contextual property panel. | Keep primary work visible and preserve selected-record context. |
| Bottom morphing navigation | Mobile command/navigation surface that adapts between compact and expanded. | Respect device safe areas and avoid covering primary actions. |
| Serif side drawer | Optional editorial / presentation style in a theme or showcase. | Do not force decorative serif typography into dense operational forms or data tables. |
| Diagonal full screen | Optional showcase or guided-experience transition. | Never delay urgent actions; disable under reduced motion or weak-device conditions. |
| Minimal top morph | Compact global navigation trigger with a restrained expanded state. | Maintain discoverability and a large touch target. |
| Page drop navigation | Optional page/workspace transition treatment. | Preserve route state and use immediate fallback for reduced motion. |
| Push-down drawer | Secondary panel that reveals content by shifting the current surface. | Avoid layout jumps, scroll loss and occluded content. |

Implementation must first inspect the current AXIMACH command rail, mobile drawer, module explorer, 3D Command Centre and shared motion engine. Reuse and extend those systems; do not duplicate navigation, add a competing menu framework or remove the existing route map.

For any adopted variant, test keyboard, touch, screen-reader labels, Escape/back behaviour, focus restoration, safe-area geometry, orientation, reduced motion, interrupted transitions and all 22 existing module routes.

## 3. Six “EPIC website effects” from the fourth and fifth screenshots

The screenshots titled **“EPIC website effects”** list the following six effects. Preserve the names exactly:

1. Action spiral
2. Dynamic hand
3. Infinite gallery
4. Zero gravity
5. 3D environment
6. Dust hologram

### Implementation interpretation and safety boundaries

The names are inspiration labels, not complete technical specifications. Before implementing any of them, define a concrete user-visible behaviour, target surface, trigger, resource budget, reduced-motion fallback and test.

| Effect | Initial capability interpretation to validate | Preferred AXIMACH placement |
|---|---|---|
| Action spiral | A spiral-path reveal or action-driven motion sequence; exact source meaning needs visual inspection. | Optional Experience Lab / onboarding demonstration. |
| Dynamic hand | A hand-like cursor, pointer or guided interaction that demonstrates a gesture or directs attention; confirm exact interaction before implementation. | Optional guided walkthrough or showcase, never a required control. |
| Infinite gallery | A continuous, navigable project/media gallery with deliberate loading and navigation boundaries. | Experience Lab, case-study or media presentation; not an unbounded production data feed. |
| Zero gravity | Floating elements with bounded physics-like motion and user-controlled intensity. | Optional showcase background or interactive demo. |
| 3D environment | A navigable spatial scene with real interaction, camera controls and meaningful content. | Existing 3D Command Centre / Manufacturing Universe only where it improves understanding; otherwise Experience Lab. |
| Dust hologram | A particle-based reveal or holographic reconstruction effect; exact visual reference needs inspection. | Optional VFX showcase, not ordinary manufacturing pages. |

No implementation is implied by this catalogue entry. Avoid heavy effects on data-entry, planning, quality, costing and operational control screens. Use feature detection, lazy loading, device-quality tiers, bounded animation loops, memory cleanup, reduced-motion behaviour and static fallbacks. Do not introduce a new rendering or animation runtime where the existing AXIMACH stack already provides an adequate capability.

## 4. Permanent adoption rules

1. Keep the complete owner-supplied master prompt and all previously recorded source entries. This extension is additive; never delete or silently replace prior requirements.
2. Treat all ten navigation patterns, all six effects and all ten website names as persistent review inputs for AXIMACH.
3. A source or technique may progress through **named → identity verified → inspected → licence reviewed → selected → implemented → tested**. Do not collapse these states.
4. The website list is not permission to scrape, copy code, reuse artwork, download protected media or reproduce a studio's proprietary design wholesale.
5. Prefer free/open-source, project-compatible implementations. Do not add paid services, external APIs or runtime dependencies without explicit approval.
6. Preserve manufacturing truth, record IDs, calculations, routes, permissions and existing user workflows.
7. Apply expressive patterns selectively. Premium quality means intentional visual decisions and excellent execution—not adding motion or effects everywhere.
8. Any new navigation or VFX implementation must be documented, accessible, responsive, performance-tested and covered by regression tests.
9. Preserve the original screenshot wording and ordering even when the exact website identity or technical interpretation remains unresolved.

## 5. Screenshot provenance

Owner supplied five screenshots on 11 December 2026:

- Screenshot 1: ten services-section website names.
- Screenshots 2–3: repeated capture of the same ten navigation patterns.
- Screenshots 4–5: repeated capture of the same six website effects.

The repeated screenshots are retained as provenance; they do not double the number of patterns or effects.

**Status:** Permanently catalogued for AXIMACH evaluation. Not all references have been fully inspected, and no implementation/completion claim is made by this document alone.


## 6. Additional owner-supplied visual concepts — 12 Dec 2026

Preserve these ten names as visual inspiration references. They are not verified implementations, source-library entries or instructions to place every effect in AXIMACH's operational dashboard:

1. **Particle scatter** — a statue formed from 90,000 dots.
2. **Blueprint reveal** — blueprint transforms into finished architecture.
3. **Gravity page** — entire page falls when clicked.
4. **Exploded view** — product components separate on scroll.
5. **Jelly scroll** — cards bend elastically.
6. **Page road** — 3D driving experience through a webpage.
7. **Flavor spin** — bottle, label and colours change on scroll.
8. **Photo tunnel** — fly through a collection of photographs.
9. **Spiral gallery** — photos wrap around a spinning spiral.
10. **Letter portal** — scroll through a giant letter.

### AXIMACH decision boundary

- **Blueprint reveal:** a restrained technical grid is suitable as context for the route traveller; a blueprint-to-finished-architecture transformation remains deferred until AXIMACH has a verified CAD/model pair and an actual workflow that needs that comparison.
- **Exploded view:** manufacturing-relevant, but must be driven by genuine assembly geometry, part identity and saved relationships. Do not create fabricated meshes or imply the schematic ProcessScene3D is as-built CAD.
- **Particle scatter / dust-like effects:** optional showcase-only candidates; no 90,000-particle scene in the shop-floor command interface.
- **Gravity page / jelly scroll:** rejected for core operational controls because they compromise predictable selection, reading and control placement.
- **Page road / flavor spin / photo tunnel / spiral gallery / letter portal:** not suitable for the PO-line production command flow; consider only in an optional product-storytelling/Experience Lab context if a real product requirement emerges.

The actual screenshot-derived implementation work and test evidence live in `docs/VISUAL_ENGINEERING_CAPABILITY_AUDIT.md`. No item above is to be reported as implemented merely because it is recorded here.
