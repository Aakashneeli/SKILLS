# Stateful components

Use these rules when the page needs menus, dialogs, accordions, forms, or other stateful controls.

- Prefer semantic HTML and existing project primitives. If a complex overlay needs a library, choose one supported by the job's dependency policy with established focus and keyboard behavior. Do not require an unavailable skill to choose it.
- Navigation menus expose expanded state, work with touch and keyboard, close predictably, and return focus when appropriate. Do not make primary navigation hover-only.
- Dialogs have accessible names, intentional initial focus, Escape behavior, focus containment where modal, and focus restoration. Popovers anchor to their triggers; dialogs remain visually centered unless the design calls for a drawer.
- Accordions preserve all source text in reachable panels and expose expanded state. Their controls remain operable during transitions.
- Buttons and links have distinct roles, visible focus, clear labels, and immediate feedback. Avoid inert `href="#"` placeholders and nested interactive elements. Indicate links to original, non-redesigned pages without rewriting their source labels.
- Forms retain source labels and relevant explanatory text. Display a concept-only notice, prevent submission and network requests, and never show a success state implying delivery. Provide original email/telephone links when available. Do not persist entered values or forward them to the original backend.
- Images have appropriate alternative text based on observable content; decorative images use empty alternatives. Do not add business claims through accessible text.
- Inspect long labels, narrow widths, missing optional images, loading failures, and keyboard navigation. Use explicit CSS transition properties. Limit tooltips to supplemental information rather than placing essential content behind hover.

Keep the component implementation proportionate to a static concept; real account, payment, collection, and messaging flows remain outside scope.

## Optical and interaction finish

Use one button height/padding/radius system, align icons optically with labels, and keep labels stable through press and focus. Pair primary, secondary, and text actions by hierarchy rather than giving every link a filled pill. Provide an immediate active response; subtle scale around 0.97 is an option, not a universal requirement. Gate hover movement to fine pointers and keep the keyboard focus ring independent of hover. Use consistent underline offsets and palette-derived selection. Test long labels and expanded controls at mobile widths.
