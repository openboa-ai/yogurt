# OpenBoa product art direction

The [component foundation replacement](engineering/quality/motion-foundation-replacement/spec.md) and [live library](https://yogurt.openboa.ai/components) apply this direction to product work. The guide uses the same React components that run in browsers and desktop WebViews.

Use the [design hierarchy](design-system-rules.md#from-philosophy-to-ui-details) to connect [Yogurt 3.0 Design Philosophy](../PHILOSOPHY.md) and the [Flat Matte Atelier specification](engineering/foundations/yogurt-2-0-atelier/spec.md) to a real screen. The system should feel clear enough to use at once and human enough to remember. Someone reviewing a decision should see what is at stake before they notice the styling. The character can have the opposite role in an agent roster, where recognizing an individual is the job. [Company guide](https://yogurt.openboa.ai/index.html) · [Surface composition spec](engineering/identity/U21A-compose-a-product-surface/spec.md)

## What carries the identity

| Choice | Use it on a real surface | Check it at actual size |
| --- | --- | --- |
| One flat canvas per appearance | Set one reading edge for related facts. Use shared alignment, whitespace and a quiet second surface to distinguish successive records. Introduce a separate plane when content overlays or groups a genuinely separate task. | Hide the logo. The person should still find the object, its condition and the next step in reading order. |
| Shape follows use | Keep the company and project silhouettes recognizable across their solid and geometric faces. Use the control's shared size and shape roles. Keep touch targets at least 44 px across. A switch has a round track to show where the thumb travels. | Check both faces at working size. An ordinary button and the switch beside it should suggest different actions. |
| One family, distinct voices at size | Use the [shared type roles](design-system-rules.md#typography) for headings, labels, body text and values. Use tabular figures where people compare values. | Read an action and its consequence together. The label is clear, the paragraph has breathing room, and numbers stay aligned when the value changes. |
| Color in small, intentional areas | Paper, ink and subtle rules carry most of the screen. Use one visually dominant action within a decision. Label state in words. Color in a project mark or a named agent can be more expressive because it identifies a subject. | Remove hue. An action, selection, warning and missing value remain distinguishable. Both themes resolve colors from the same numbered palette. |
| Space as grouping | Give related controls one reading edge and one inset. Keep labels, values and help close. Save the larger gap for a change of task. Follow [spacing and control roles](screen-composition.md#type-spacing-and-surfaces) and [interface geometry](design-system-rules.md#interface-geometry). | A person can tell which help, error or action belongs to which item at 320 px and at increased text size. |
| Movement from a cause | A pressed control responds at its point of contact. An anchored menu emerges from the trigger, an indicator follows a selection, and a busy label holds its space. End the movement when the new relationship is clear. | Watch the first frame, interrupt the movement and read the final state. With reduced motion, the same control and outcome remain apparent. |

Follow the [brand contract](../catalog/brand.json) for marks, color and voice. Routine controls, borders and focus rings stay cool-neutral, calibrated mineral tones carry domain reality, and Matte Orange (`#E27D31`) marks the singular focal commitment. Use the [UI roles](../design/tokens/ui.json) for surfaces, states and data. The [1.0 specification](engineering/foundations/yogurt-1-0-architecture/spec.md) records the earlier blue palette.

## Three surfaces, three first reads

| Surface | First read | Composition | Where expression belongs |
| --- | --- | --- | --- |
| Company introduction | “Every limit has a shelf life.” | Place the B2 signature and give the headline a generous reading measure. Follow with the short Vision statement. Keep **OpenBoa** (**Boa** = *Business of Agents*) as the bridge from permanent purpose to current practice in approach and brand-origin copy. | The wordplay and distinctive mark carry the character. [Company copy](https://yogurt.openboa.ai/index.html#identity) |
| Meatball decision | The object and consequence of the choice | Lead with the decision. Put project, revision and consequence next to it. Place the explicit action after those facts and leave cancellation easy to find. | The small peppered food mark identifies the project. Use direct confirmation and recovery language. [Review pattern](intents/patterns/I13-review-a-decision/spec.md) |
| Sourdough record | The value, unit and time observed | Place the value and unit on one reading line. Group source, time and coverage below. Put missing facts in words and show only an available action. | The scored loaf identifies the owner. A stale or unknown value has a text treatment with its date or reason. [Inspection pattern](intents/patterns/I12-inspect-a-record/spec.md) |

A named agent can own the first reading position in a roster or transcript. Give it the established fitted silhouette, eyes and name, on a transparent surround. The contour and its cut stay visible at row size. The state text stays beside it. The rest of that screen follows the same type and spacing as a decision or record. [Agent identity](intents/artwork/I06-recognize-an-agent/spec.md) · [Agent response](intents/patterns/I20-follow-an-agent-response/spec.md)

## How to review a new composition

Apply the [UI quality criteria](design-system-rules.md#ui-quality-criteria) to the normal state, one difficult state and one narrow layout. Read them without the masthead, then without hue. Name the person’s task, the most important object or fact and the next available action. Restore the artwork and check that it identifies the right entity. Operate the control at normal speed before discussing its resting appearance. A visually plausible page can still present the wrong project, hide a consequence or celebrate an unknown result. [Interaction quality](how-to/component-quality.md) · [Design records](README.md)
