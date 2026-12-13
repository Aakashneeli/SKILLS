# Motion policy

Use this policy when implementing animation. It consolidates the source skills; do not stack their separate timing rules.

## Decide before coding

1. Establish frequency and purpose. Frequent controls respond immediately. Occasional transitions may explain feedback, state, or spatial continuity. A marketing page may earn one authored focal sequence. Static presentation is valid when motion adds nothing.
2. Choose the cheapest sufficient tool: CSS transitions for state changes, CSS animations for predetermined sequences, WAAPI for imperative control, and Motion for springs, gestures, or coordinated exits. Provide a visible fallback for entry effects and newer browser features.
3. Prefer transforms and opacity. Bounded clipping, color, or subtle blur may be used when the visual brief justifies them and browser checks show acceptable behavior. Layout animation needs a concrete reason, such as an accordion. Avoid claiming that a property or library automatically guarantees GPU acceleration; verify the actual effect.

## Shared motion tokens

Reuse existing tokens; otherwise choose from these defaults:

| Use | Duration | Easing |
| --- | --- | --- |
| Press feedback | 100–160 ms | `cubic-bezier(0.23, 1, 0.32, 1)` |
| Small control or popover | 125–200 ms | same ease-out |
| Routine state transition | 150–250 ms | same ease-out |
| Deliberate spatial transition | 200–300 ms | `cubic-bezier(0.77, 0, 0.175, 1)` |
| Authored marketing entrance | 300–800 ms | selected ease-out or ease-in-out |

Use `ease` for modest color changes and `linear` only for constant motion. Longer focal sequences must keep content readable and controls usable throughout. Keep bounce subtle; when a gesture benefits from a spring, a starting configuration is `duration: 0.5, bounce: 0.2`, adjusted only for an observed interaction problem.

## Interaction behavior

Use transitions for rapidly toggled states so they retarget smoothly. Use springs when gesture velocity must survive interruption. Anchor popover transforms to the trigger; centered dialogs keep centered origins. Scale entrances from roughly 0.95 with opacity when appropriate, never from zero. Subtle press feedback may use scale 0.97 without shifting layout.

Routine keyboard actions update immediately. Do not delay focus, state changes, navigation, or input until animation completes. Pointer-specific decoration must not determine keyboard behavior. A stagger is for a real group entering together: 30–80 ms between siblings with a short total delay. Keep text-heavy sections readable instead of applying reveal choreography throughout the page.

Exit along a coherent path, usually faster than entry. Stop nonessential loops offscreen and in hidden tabs. Gate hover motion with `(hover: hover) and (pointer: fine)`.

## Accessibility and verification

Provide `prefers-reduced-motion` alternatives that remove spatial movement and preserve clear state feedback. Avoid scroll hijacking and motion-dependent access to content. Verify interruption, repeated activation, keyboard input, and reduced motion in the browser. Keep performance claims scoped to what was measured; simplify effects that visibly stutter on the tested viewport/device.
