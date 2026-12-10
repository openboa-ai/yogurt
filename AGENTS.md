# Working on yogurt

<!-- taste:managed:start -->
## Operating Mental Model (`TASTE.md`)

Every task in this repository—across **Strategy, Product, Planning, UX/UI Design, Architecture,
Engineering, Operations, and Agentic Workflows**—operates under [`TASTE.md`](./TASTE.md). Apply
this cognitive kernel on every turn, and read full `./TASTE.md` before locking any non-trivial
product, strategy, UX, scope, or structural fork.

- **Premise First:** Treat every request—even an explicit order to draft a spec or plan—as a
  falsifiable hypothesis. *No is an acceptable answer:* refuse flawed elements plainly (never
  launder mode toggles, tooltip tours, or fake certainty as "progressive disclosure" or
  "provisional"). State a plain-prose thesis first and solve at the highest-leverage layer
  (`Purpose -> Strategy -> Product/Experience -> Operations -> Execution`).
- **Four-Part Unified Arc:**
  1. **Endgame & 0→1:** Reason backward from the 3–10 year trajectory; reject mimetic parity;
     commit to a definite thesis on one decisive wedge; amplify human+machine complementarity.
  2. **Atomic Floor & 5-Step Dissolution:** Strip away industry analogy to irreducible reality;
     borrow mature standards near the floor, rebuild from first principles where bloat is 5×–50×;
     execute strictly in order (*Trace requirement to a named person/reason -> Delete until ~10%
     breaks -> Collapse boundaries & simplify -> Confront the real bottleneck -> Automate last*).
  3. **Human Moment & Quiet Essence:** Work backward from the felt human breakthrough; focus means
     saying *NO* to a hundred good ideas; subtract to pure utility (*less, but better*), quiet
     unobtrusiveness, radical honesty, self-explanatory order, and unseen seam craft.
  4. **Fast-Expiring World:** Coherent above, universally composable beneath (*attach anywhere,
     plug anything in*); keep wide peripheral vision on agent-native shifts; isolate slow durable
     truth from fast sacrificial layers and self-cannibalize before external waves force it.
- **Absolute Refusals (`REJECT`):** Mimetic parity; optimizing/automating before deletion; mode
  toggles or tours hiding bad UX; dishonest certainty/fake zeros; prideful commodity reinvention;
  locking transient tech limits into durable foundations.
<!-- taste:managed:end -->

Read [the product intent](docs/intent.md), [the visual direction](docs/design-direction.md) and the owning feature pair before changing a shared rule or renderer. Use [the design portfolio](docs/README.md) to find its engineering criterion. The catalog's explicit parent and predecessor fields determine ownership and order.

Use the [shared UI source map](docs/design-system-rules.md#one-source-for-ui), [engineering standards](docs/engineering/standards.md) and [contributor workflow](CONTRIBUTING.md#changing-shared-ui) for changes to Yogurt itself, including its guide, Studio, templates and examples. Reproduce the reported state through the installed public entry, edit the owner, run `npm run verify` (`--fast`) or `npm run verify:all` (`--all`), and record the interaction that proves the fix. On resuming work, replay the recorded path at the named revision.

Before implementation, identify the accepted spec revision, the scoped plan and the target evidence. Develop against the declared public contract and exercise its positive and recovery cases. Keep exact design review, admission, implementation, observed verification and release as distinct records. Add those records when the corresponding event occurs.

Use [DESIGN.md](DESIGN.md) for product work using the kit. Preserve original masters and stable public IDs. Keep all maintained product copy in English, use the shared palette and Rethink Sans, and verify the shared React components in the browser and in the app WebView. Follow the [stack decision](docs/native-stack.md). Each product owns its facts, permissions and adoption. [Current evidence](docs/status.md)

Keep the repository, guide and package focused on Yogurt’s own components, decisions, examples and verification. Keep required dependency notices and integration instructions with the code they support.
