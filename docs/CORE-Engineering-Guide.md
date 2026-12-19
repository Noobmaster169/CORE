# CORE Engineering Guide

**Component-Oriented Reasoning and Engineering**  
Product specification, implementation plan and operating manual for the first development team  
19 December 2026 • Version 1.1 • Engineering, evaluation and technical report plan

**Start here if you have no prior context.** Mario is a founder and developer who delegates substantial implementation work to coding agents. His systems now contain decisions he cannot confidently explain, inspect or change. Build a tool he can use inside his normal coding session to regain that ability. Begin with one real workflow, follow it through code and state, and make its consequences understandable. Leave the next session enough evidence to continue without the previous chat.

This file is self-contained. The links in section 21 are for verification and reuse. Prior conversations, private memories, the earlier research specification and the pilot archive are unnecessary to start. The engineering project supersedes the earlier research plan for implementation purposes. Build the usable tool first. In parallel, preserve examples and measurements for the engineering evaluation and independent technical report in sections 17–20. Publication is a goal, never a prerequisite for shipping a useful tool.

**Reading paths.** An implementation agent should begin with sections 1–6, 13 and 16. An evaluation agent should begin with sections 3–5 and 17–19. A manuscript author should use section 20 and cite the relevant primary sources in section 21. Version 1.1 adds the evaluation and publication track. No new comparative results are claimed.

**Status conventions**

- **Agreed direction** means the reason for the product and its main interaction model. Preserve these unless the owner changes direction.
- **Recommended default** means the implementation decision an agent can take today. Record why if repository evidence suggests a better option.
- **Illustration** means a fictional example, sample output or proposed interface. No claim about Mario's actual trading repository follows from the examples.
- **Observed** means a previously executed check or an explicitly identified upstream result. The guide does not certify that a CORE implementation exists. Inspect the working tree first. Names, commands, package scope and file formats below are proposals until implemented.

## Navigation

1. [The problem and the product promise](#1-the-problem-and-the-product-promise)
2. [What the developer installs and experiences](#2-what-the-developer-installs-and-experiences)
3. [What to adopt from existing work](#3-what-to-adopt-from-existing-work)
4. [Engineering evidence from the earlier pilot](#4-engineering-evidence-from-the-earlier-pilot)
5. [The first complete example](#5-the-first-complete-example)
6. [The coding agent's operating manual](#6-the-coding-agents-operating-manual)
7. [Components, knowledge and ownership](#7-components-knowledge-and-ownership)
8. [Extraction and retrieval](#8-extraction-and-retrieval)
9. [Changing a system in both directions](#9-changing-a-system-in-both-directions)
10. [CLI and machine interfaces](#10-cli-and-machine-interfaces)
11. [The visual explorer](#11-the-visual-explorer)
12. [Implementation architecture](#12-implementation-architecture)
13. [Delivery sequence and first handoff](#13-delivery-sequence-and-first-handoff)
14. [Verification and release criteria](#14-verification-and-release-criteria)
15. [How to improve the product](#15-how-to-improve-the-product)
16. [Reusable instructions and templates](#16-reusable-instructions-and-templates)
17. [Engineering report and contribution](#17-engineering-report-and-contribution)
18. [Evaluation protocol and comparisons](#18-evaluation-protocol-and-comparisons)
19. [Real-world use and cumulative value](#19-real-world-use-and-cumulative-value)
20. [Paper outline and publication plan](#20-paper-outline-and-publication-plan)
21. [Sources and version notes](#21-sources-and-version-notes)

## 1. The problem and the product promise

### Why Mario started CORE

A developer asks an agent for a feature. The agent chooses an architecture, writes code, fixes compilation errors and demonstrates a working happy path. The developer tests the feature, accepts it and moves on. The next request builds on choices buried in the previous implementation. Over time a perfectly plausible answer to “does it work?” can coexist with no reliable answer to “what happens if this event arrives twice after a restart?”

There are two people to design for. The **builder** needs to retain control while delegating work. The **next reader** might be Mario three months later, a teammate, a reviewer or an agent with an empty context window. That person inherits the implementation, often without the conversation that produced it. Both need a way to find the rule, see its consequences, inspect what enforces it and understand how to change it.

| Experienced problem | What the product must let the developer do |
|---|---|
| Knowledge debt | Trace a real input from its entry point to its final observable effect. |
| Technical debt | See which shortcuts exist, their consequences, a concrete example and the cost of deferring them. |
| Architectural debt | Identify competing owners, misplaced responsibilities and unexpected dependencies. |
| Forgotten decisions | Recover why a trade-off was accepted, who authorized it and when to reconsider it. |
| Uncertain dependencies | Find direct consumers, data readers, indirect effects and areas analysis could not resolve. |
| Dependence on a specific chat | Reopen the repository with a fresh agent and recover current knowledge from tracked artifacts and evidence. |
| Review by demonstration | Compare promised behavior, observed implementation and relevant checks, including failures and omissions. |

The goal is **intellectual ownership**. Mario should be able to predict a new case, challenge an implementation decision, locate the relevant source and design a change without asking the original agent to reconstruct everything. A prettier diagram is useful only when it helps one of those actions.

### What counts as a component

A component is a named responsibility with a boundary. You can say what it receives, what it promises, what state it owns, what other responsibilities it uses and how to tell whether it behaved correctly. It may be implemented by several files. One file may contain several responsibilities. A directory, class or cluster of imports is a clue, never sufficient proof.

A **component base** is the navigable representation of those responsibilities that accompanies the repository. Open a component to see what it owns. Open a connection to see what crosses it, in what units, under which assumptions and with what failure semantics. Open a decision to discover why. Open evidence to reach the exact source, test or observed trace. Edit the intended behavior to start a change.

Three operations give the product its shape.

| Operation | Starting point | Result |
|---|---|---|
| Reverse engineering | Existing code, configuration, schemas, tests and history | A reviewed explanation of the system as implemented, with uncertainty exposed. |
| Forward engineering | A requirement, changed rule or design proposal | A scoped plan, explicit decisions, implementation and verification. |
| Synchronization | A code change, design edit or both | A review of what moved, what still holds and what needs a decision. |

### Boundaries

CORE supplements the coding agent, IDE, terminal, Git and test runner already in use. Keep the source accessible and authoritative for what is implemented at a given snapshot. Preserve developer-approved intent even if code contradicts it. A test result supports only the scenario it exercises. A model-generated interpretation can be wrong.

Defer a new IDE, custom programming language, hosted agent service, general-purpose code generator, universal language support, automatic repository rewrites, mandatory vector database and cloud account system. No new inference service is needed by default. The existing agent still consumes its normal tokens and may send context to its configured provider. Local storage cannot make a remote coding agent private.

## 2. What the developer installs and experiences

### One product with three surfaces

| Surface | Main user | Job | Earliest useful form |
|---|---|---|---|
| CORE Skill | Existing coding agent | Choose what to investigate, explain it clearly, surface important choices, implement and review. | Project skill plus short project instructions and templates. |
| CORE CLI | Agent, developer and later CI | Inspect the repository, retrieve bounded context, validate records, compare revisions and report stale evidence. | Local executable with text and JSON output. |
| CORE Explorer | Developer or reviewer | Navigate the same information spatially, inspect evidence and eventually propose edits. | Markdown, tables and Mermaid first. Local browser UI when navigation becomes a constraint. |

```mermaid
flowchart TD
    U["Developer"] --> A["Existing coding agent"]
    U --> V["Local explorer"]
    S["CORE Skill"] --> A
    A --> C["CORE CLI"]
    C --> E["Shared engine"]
    V --> E
    E --> M["Reviewed knowledge"]
    E --> I["Disposable index"]
    E --> R["Source, Git and test evidence"]
    A --> R
```

The CLI does repeatable work. The agent interprets ambiguous code and communicates with the user. The developer owns consequential design choices. The explorer renders and proposes changes through the same engine. No surface should maintain a private version of the architecture.

### First session in an existing project

In the first prototype the developer installs only the skill into an existing agent environment. A packaged release could eventually look like this. The package name is illustrative and availability is unconfirmed.

```bash
npm install -g @core-dev/cli
cd my-trading-app
core init --dry-run
core init
core doctor
core index
core status
```

The installer detects the repository root, workspace packages, languages, package manager, TypeScript projects, Git state and supported agent integration points. Preview exactly which files it will create or merge. Prefer repository-local installation. Preserve user instructions and existing skills. Make reinstallation idempotent. Detect a binary name collision and offer an explicit package runner or alternative binary. Document uninstall and leave reviewed project knowledge intact unless removal was requested.

The first promised integration is one working Codex session. Add Claude Code, Cursor and others by testing their actual skill discovery and project instruction mechanisms. Keep host-specific registration separate from the common workflow. A CLI invocation alone cannot ask the current agent to reason unless the host supports that action. Provide a copyable prompt when automatic invocation is unavailable.

**Mario asks** “I haven't touched this project in three months. Walk me through how everything works. Start with the trading path.”

The agent first identifies the revision and scope. It finds runnable entry points, groups the major responsibilities, then explains one path end to end. It should say which parts remain unexplored. A large repository should yield a useful first slice before the entire index or documentation is complete.

**Illustrative first answer**

> A strategy decides which orders should exist. The execution layer sends requests to the venue. The fill listener reports what actually traded. The grid engine uses those reports to decide what to replace. The important boundary is where a fill becomes a durable replacement request. I found the in-memory duplicate check. I have not established that it survives a restart. The fastest way to resolve that is to replay a known fill against a fresh process using the same database.

Then show a small system map, link the relevant source and offer the most informative next component. Avoid a file-by-file dump.

```mermaid
flowchart TD
    SM["Strategy manager"] --> GE["Grid engine"]
    MD["Market data"] --> GE
    GE --> EX["Execution engine"]
    EX --> VA["Venue adapter"]
    VA --> FL["Fill listener"]
    FL --> GE
    FL --> PF["Portfolio"]
    GE --> DB["Persistent state"]
    PF --> DB
```

This map mixes a few responsibilities to demonstrate an event loop. In the actual product label each edge by meaning. An event sent from a venue and an import pointing to a library have different directions and implications.

### Everyday interactions

| Developer request | Expected response |
|---|---|
| “Go deeper into the grid engine.” | Expand calculator, allocator, fill processing, state and recovery as supported by evidence. Keep the parent and external dependencies visible. |
| “Where is the replacement price calculated?” | Show the exact symbol, its inputs, rounding rule, one numerical example and the next consumer. |
| “What if two fills arrive simultaneously?” | Trace interleavings, persistence and external effects. State which guarantees follow from locks, constraints or tests and which remain open. |
| “What changed since I last worked here?” | Compare against a selected revision or saved snapshot. Group by changed behavior, affected consumers and evidence needing refresh. |
| “Add another exchange.” | Show current assumptions, propose a seam, identify material choices, then implement the agreed scope. |
| “Is this safe to merge?” | Present evidence, failures, untested boundaries and remaining decisions. Do not certify correctness from a green structural check. |

The agent can infer the mode. Explicit invocations such as `$core analyze` are illustrative shortcuts. Users should be able to speak normally. Keep general answers concise and let “show the logic,” “why,” “what if” and “show code” reveal deeper layers.

## 3. What to adopt from existing work

### SGE belongs in the first implementation decision

**Spec Growth Engine (SGE)** is the closest existing alternative for keeping architecture, intent, code and verification aligned. Graphify is a useful reference for repository indexing and distribution. These solve different parts of the problem. Treat SGE as a serious candidate for the contract layer from day one.

There are three separate claims here. An implementation can run. A check can catch the error class it targets. A developer can gain durable understanding from using the workflow. Evidence for the first two does not establish the third. The materials reviewed for this guide do not establish that SGE reliably improves long-term human comprehension across arbitrary codebases. Its mechanisms are concrete enough to reuse and its workflow deserves a practical trial.

### How SGE works and how CORE should use it

SGE organizes a system into an ownership hierarchy. Its node-level `SPEC.md` files distinguish outward promises from internal design, declare dependencies and associate nodes with source files. Cross-cutting constraints live in `ARCHITECTURE.md`. A focused context path, called the Spine, supplies relevant ancestors and dependency contracts. The tool can compare observed code relationships with declared dependencies and record verification evidence. Its adoption workflow matters because Mario already has working repositories.

The implementation examined also separates planning, coding and review responsibilities. For CORE, retain those distinct activities even when one existing agent performs them sequentially. A second pass by the same agent is a self-review. Label independent review only if it actually occurred. Full autonomous orchestration is optional.

| SGE concept | CORE behavior | Avoid duplicating |
|---|---|---|
| System, container and component nodes | Render expandable responsibility hierarchy. Preserve external IDs. | A second hand-maintained ownership tree. |
| Contract and acceptance criteria | Show inputs, outputs, conditions, exceptions and promises. | Copying the same promise into several editable descriptions. |
| Design and verification approach | Explain implementation and link checks to each consequential rule. | Treating a planned check as a completed run. |
| Ownership globs and declared dependencies | Seed the map, compare with observed import and call relationships. | Treating a declared relation as proof of runtime behavior. |
| Spine | Retrieve parent purpose, applicable constraints and relevant dependency contracts. | Injecting the whole project into every conversation. |
| Drift and evidence checks | Surface structural violations as specific diagnostics and preserve their scope. | Presenting a pass as evidence of correct business behavior. |
| Protected changes and goal records | Highlight changes affecting public contracts, stored data or external consumers. | Inventing a mandatory approval ceremony for ordinary edits. |

**First integration check.** On a disposable fixture and then a selected real slice, model one responsibility in a native SGE contract. Include the relevant acceptance criterion, exception and source ownership. Run the available ownership, dependency and evidence checks. Retrieve the focused context and have the CORE skill explain the result. Record setup effort, missed edges, unsupported host assumptions and what remains difficult to explain. If this provides the necessary storage, use it and keep CORE thin.

**Recommended interoperability policy**

1. Detect existing SGE or other architecture records during discovery. Read them before generating alternatives. Start with read-only import.
2. Select one authoritative home per fact. In an SGE project, existing promises and ownership remain there. CORE stores references, workflow steps, evidence associations and extra details only where needed. In a plain project the Markdown contract is sufficient initially.
3. Normalize selected fields into an internal model, retaining source path, upstream ID, field location, revision and unrecognized content. Report unrepresentable information. Never silently flatten a complex acceptance criterion.
4. Render a proposed edit back to the owning format only after parser and round-trip tests pass. Preserve comments, ordering where meaningful, unknown keys and developer prose. Until then, show a patch proposal or edit the canonical document carefully through the host.
5. When a second system conflicts with an accepted record, show both sources. Do not automatically pick the newest text. An external spec change and a code observation answer different questions.
6. Pin and record the tested upstream revision, host and plugin requirements. The published method and evolving implementation may differ. Verify licensing and notices before bundling code. A Python engine is an optional subprocess or external tool, never a mandatory rewrite into TypeScript.

### Other approaches worth using

| Approach | What it contributes | Practical decision for CORE |
|---|---|---|
| Graphify | CLI plus agent skill, code and document graph, relationships with supporting sources, scoped queries. | Try as a read-only provider for symbols, relationships, paths and neighborhoods. Check alias handling, stable IDs, update behavior, provenance and output size before writing an indexer. |
| Project Atlas | Editable architecture map, YAML representation, plan and diff workflow, rules and decision records. | Test whether the existing editor can render one slice and propose a meaningful change. Reuse the interaction or adapter if it preserves important detail. |
| Vibe-GUIDE | A live architecture graph linked to a coding agent and editable through the UI. | Make chat and visual navigation complementary. Preserve source jumps and a stable layout. Let a reader inspect the diagram and issue a change in chat. |
| C4 and software reflexion models | Levels of architectural detail, mapping between intended and observed structure. | Distinguish ownership, dependency and runtime diagrams. Show agreement, missing relationships and unexpected ones. |
| RepoGraph and ArchAgent | Definition/reference neighborhoods and architecture recovery using dependency context. | Retrieve a bounded slice around a symbol or entry point. Require a justification for inferred component boundaries. |
| CodeWiki and generated documentation | Hierarchical descriptions, diagrams and browsing. | Try a generated walkthrough as a cheap fallback. Keep scenario, evidence and freshness visible. |
| A-SAW and JDomInO | Structured architecture documentation with review, and mappings between code and higher-level models. | Preserve identity across edits. Require explicit reconciliation for renames and ambiguous reverse mappings. |
| Native compiler, Git, language service, lint and tests | Precise symbol resolution, change history, cheap defects and executable witnesses. | Use these directly wherever they answer the question. Avoid expensive inference for mechanically decidable facts. |

### What the evidence actually supports

- The earlier local check at SGE revision `8e478c1` ran **90 passing tests** across selected adoption, evidence, drift and gate modules. Local Atlas checks ran **14 passing plan and diff tests** at `4d4eec6`. This confirms selected tooling worked in that environment. Full agent adoption and human learning were not evaluated.
- A separate TypeScript check for this guide used two owned files. The inspected SGE drift function blocked an undeclared relative import and passed the same import after declaration. With `@app/store` mapped to `./src/store.ts` by TypeScript paths, it reported zero edges and passed without a declaration. TypeScript 5.9.3 resolved the alias to the file. This is a specific reason to supplement heuristic import checks with compiler resolution. Runtime resolution still depends on the actual build or loader.
- Vibe-GUIDE compared 16 developers across three cumulative tasks. Median comprehension scores were 6 and 5.5 out of 16. Both groups earned 44 points in aggregate. Graph users earned more relationship points and fewer exact-location points. The estimates were uncertain. Four of 47 requests in the graph condition started as graph edits, all from one participant. Give both “what depends on this?” and “where exactly is it?” equal prominence.
- Published results on agent task success, documentation scores or architecture recovery are useful when selecting implementation techniques. They cannot answer whether Mario will still understand a particular workflow next week. A long instruction file can also consume context without improving the work. Keep the project instruction short and load the detailed procedure on demand.

**Build decision.** Start with a skill over existing tools and contract files. Add a CORE capability only when a concrete workflow breaks or becomes unnecessarily costly. A successful product could remain a skill, a few adapters and a lightweight review command.

## 4. Engineering evidence from the earlier pilot

Keep these cases as product requirements. They explain why the interface needs direct source links, executable examples, unaffected neighbors and clearly labeled uncertainty. The previous checks were local feasibility work. No CORE agent or human comprehension advantage was measured.

### A function can pass while its caller breaks

In a Seaborn bootstrap task the public request named the algorithm module. The supplied corruption also removed an import in a consumer. Restoring the full reference algorithm while leaving the import absent passed 13 feature tests and 382 selected regression tests, with five expected failures. An existing caller test outside the selected suite failed at `seaborn/_statistics.py:517`. Nine other tests in that class passed. Pyflakes identified the missing name at both lines 517 and 570.

**Product consequence.** For a changed symbol, review incoming consumers and the containing package. Run cheap lint and targeted caller tests. A command restricted to newly edited lines can miss a broken caller already present in the worktree. If lint provides the answer, link that diagnostic directly.

### State can escape its intended lifetime

A Metaflow stub generator must clear module-specific imports when starting a new module. Replacing fresh set creation with reuse of the previous set left all 31 feature and 14 selected regression tests passing and produced no new Pyflakes warning. A controlled two-module example used the real reset and file-writing loop with substituted discovery and stub generation. Only module A required `decimal`. The changed version also emitted the import in module B.

| Output | Fresh set | Reused set |
|---|---|---|
| A | Imports decimal | Imports decimal |
| B | No decimal import | Imports decimal |

**Product consequence.** Ask what a piece of state belongs to and when it should end. A one-input demonstration cannot establish isolation between successive requests. Preserve the first case as the unchanged neighbor. A short contract and a two-step test can solve this without a specialized editor.

### Structural checks have a defined scope

The earlier pilot screened 48 SWE-QA questions, selected three operations in each of Django, Flask, SQLFluff and Streamlink, and constructed 12 controlled edits. Each edit changed one target outcome while preserving a neighbor. The isolated SGE drift check passed all 12 original and all 12 modified single-owner slices. A separate forbidden cross-owner import was blocked. The edits were deliberately chosen to preserve dependency structure. This was a scope check, not an estimate of the effectiveness of the full SGE workflow.

Keep the following scenario families as inspiration for fixtures. Router veto versus permission, default versus explicit exception handling, accepted versus unsupported SQL forms, a width threshold exactly at the limit versus below it, and a parent option inherited by one child but absent from an unrelated class. A simple rule often needs just two contrasting examples.

### Why context should include consumers

The 100-task FeatureBench fast split examined earlier had a median of eight affected paths and four directories in its corruption patches. Twelve prompts named every affected path. Seventy-two left at least three paths unmentioned as exact strings. File paths are proxies. A removed import can account for a whole path and a valid implementation can use different files. Never tell a developer that every affected path must be edited.

Only the two tasks above were exercised locally with selected pytest paths. No official container score, independent reader comparison or autonomous agent trial was produced. The useful engineering takeaway is to check both sides of an interface and the lifetime of state, even when selected tests pass.

## 5. The first complete example

### The request

> For each partial buy fill, create a replacement sell one grid level higher. Recover after a disconnect.

This is a **synthetic example** for a TypeScript fixture. It describes no verified exchange API or real production implementation. Use integer quantities in the fixture and a fake venue. Never submit a live order to demonstrate this workflow.

### Step 1. Recover the current system

Start at the event subscription, identify the decoder, follow the handler to the grid decision, find persistent writes and examine the outbound request. Read schema constraints and the recovery worker as well as the happy path. Identify tests that cross those boundaries. Report any points where the relationship is inferred, including event subscriptions or dynamically registered handlers.

```mermaid
sequenceDiagram
    participant L as Listener
    participant G as Grid strategy
    participant D as Store
    participant E as Executor
    participant V as Fake venue
    L->>G: Normalized execution
    G->>D: Record intent by execution key
    alt Existing intent
        D-->>G: Return existing record
    else New intent
        D-->>E: Pending work available
        E->>V: Submit replacement
        alt Acknowledged
            V-->>E: Order identifier
            E->>D: Record acceptance
        else Response lost
            E->>D: Mark outcome uncertain
            E->>V: Reconcile if supported
        end
    end
```

This diagram describes a proposed recovery design. It does not establish that an existing implementation does these things. A live handoff from store to executor could be a poll, queue or subscription. Inspect the implementation and label it.

### Step 2. Open the connection

| Aspect | What to capture |
|---|---|
| Sender and receiver | Listener emits a normalized execution. Grid strategy accepts it. |
| Identity | Venue, account scope, market, order ID and execution ID. Determine the actual uniqueness scope from the venue's documentation and observed data. |
| Values | Fill quantity in base units, execution price in quote per base, side, grid level and event time. Document rounding and precision. |
| Delivery | Can delivery repeat, occur out of order or be lost during disconnect? Is historical replay available? |
| Ownership | Which component is allowed to create the replacement intent? Which process may send it? |
| Failure | What happens when the identifier is missing, storage fails or acknowledgment is ambiguous? |
| Evidence | Decoder, event type, producer, handler, uniqueness constraint, outbound adapter and scenario tests. |

The same order ID can have multiple fills. Identical price and quantity can represent different executions. A title like “deduplicate fills” leaves the identity decision unresolved.

### Step 3. Explain the decision in numbers

For this fixture assume one strategy, one account, one market, valid quantity increments and a unique execution key within that scope. The strategy produces one logical replacement per distinct fill. Quantities below a venue minimum and aggregation are separate policy choices.

| Event | Correct total local quantity | If keyed only by order | If execution keys exist only in memory |
|---|---:|---:|---:|
| Order O, fill A for 4 | 4 | 4 | 4 |
| Order O, fill B for 6 | 10 | 4 | 10 |
| Restart, replay A for 4 | 10 | 4 if the order key persisted | 14 if prior intents persisted |

The right-hand columns are alternative failure models. The first incorrectly suppresses a legitimate fill. The second forgets the replay. Neither the total quantity nor a local unique row proves how many orders the external venue accepted.

Another useful contrast is two independent four-unit executions versus the same four-unit execution delivered twice. Expect eight and four respectively. For fractional examples, fills of 0.3 and 0.2 target 0.5 before lot constraints. Use exact fixed-point quantities in a real implementation.

### Step 4. Make a design decision explicit

**Observed in the hypothetical starting code** — a Set remembers execution identifiers until process exit.

**Desired behavior** — once an execution has a recorded replacement intent, reprocessing it after a restart must not create another intent.

**Recommendation** — store a stable scoped execution key with the durable intent, enforce uniqueness at the storage boundary and retain a discoverable pending record. Define the atomicity boundary so a crash cannot produce a permanent “seen” marker without recoverable work. If the venue cannot supply a trustworthy identity, expose that gap instead of manufacturing certainty from a timestamp.

**Independent external question** — when a submission times out, the venue may already have accepted it. Reconcile with supported venue identifiers or surface an unresolved state. Never infer a right to resubmit solely from the absence of a local acknowledgment.

| Responsibility | Change | Required evidence |
|---|---|---|
| Listener | Preserve stable identity through decoding and replay. | Two same-size fills with different identities remain distinct. |
| Strategy and store | Make the durable intent unique under concurrent delivery. | Two workers race on one execution. One logical intent remains. |
| Executor | Distinguish pending, acknowledged, rejected and uncertain outcomes. | Simulate acceptance followed by lost response. Check the fake venue ledger separately. |
| Recovery | Find unfinished work without repeating acknowledged work. | Restart after the local commit and before submission, then after send and before acknowledgment. |

Do not impose these details on Mario's system without inspecting the real code and clarifying consequential policy choices. A change in local storage can also require migration, backfill, compatibility and rollback decisions.

### Step 5. Close the loop in language a developer can use

A good review could read as follows, **assuming those exact tests actually ran**.

> Previously, the process remembered a fill until it restarted. Now the store rejects a second intent for the same scoped execution key. Two different fills on one order still create two intents. In the restart example the local target stayed at ten units. The fake venue test confirms the worker checks an uncertain submission before retrying. We have not established whether the real venue supports the same lookup. That is the remaining deployment risk.

Link the declaration, implementation, scenario results and unresolved integration. If checks did not run, describe expected outcomes and mark them unverified.

### Variant A. Accumulate quantities below a minimum

The developer edits a rule through chat or the explorer. “Accumulate small fills until they reach the venue minimum.” Show the difference before implementation.

| Condition | Starting behavior | Proposed change |
|---|---|---|
| Below minimum | Attempt a replacement per fill | Add to a pending balance in the agreed scope |
| Threshold reached | No explicit policy | Submit the valid amount and retain any residual |
| Restart | Prior behavior unknown | Restore the pending balance and contributing fill identities |

The agent should ask whether balances are per order, per grid level or another grouping only if existing evidence and the request do not settle it. Explain why grouping changes price and cancellation behavior. Account for concurrent updates, residuals, changing lot sizes, partial cancellation and stop conditions. If aggregation is chosen, the earlier one-intent-per-fill assumption may no longer hold. Preserve a record of each contribution and define a new invariant on total quantities. Retire superseded tests explicitly.

### Variant B. Add another exchange

A hypothetical Solana-specific execution path grows a Hyperliquid adapter. First determine whether the grid engine currently depends on transaction signatures, confirmation states, lot rules or a particular event stream.

```mermaid
flowchart TD
    G["Grid engine"] --> I["Execution contract"]
    I --> S["Solana adapter"]
    I --> H["Hyperliquid adapter"]
    S --> SR["Solana transport"]
    H --> HR["Hyperliquid transport"]
```

Define which capabilities are actually common. Decide how identifiers are scoped, how partial fills appear, which errors are retryable and whether a strategy spans venues. Keep unsupported capabilities visible. Use fake adapters for contract tests and separate live integration evidence. A shared TypeScript interface cannot establish equivalent delivery semantics.

## 6. The coding agent's operating manual

### Core behavior

The agent's explanation is a product surface. A working CLI with an agent that says “implemented, six files changed, tests passed” has missed the primary requirement. For meaningful changes, explain the mechanism and give a concrete consequence. For a spelling correction, be brief. Never force eight headings into every answer.

The skill can be invoked explicitly or selected from the task. One conversation may move through several modes. The agent should honor requests for explanation without modifying project code. A question about a design is not permission to implement it.

| Mode | Trigger | Work | Output |
|---|---|---|---|
| Analyze | New repository, stale map, unfamiliar subsystem | Discover ownership, entry points, data and workflows. Trace a representative path, then expand. | Current map, evidence, gaps and useful next entry point. |
| Explain | “How does this work?” or “Why?” | Retrieve only the relevant slice, inspect exact source and construct a worked example. | Answer first, mechanism, branch or exception, evidence and limits. |
| Design | Requirement or changed rule | Compare current and proposed behavior. Identify consumers, migration risks, alternatives and unresolved policy. | Small decision record and scoped implementation plan. |
| Implement | Authorized, sufficiently specified change | Load context, add a failing example when practical, make the change, test neighbors and refresh observations. | Code, checks and updated knowledge within scope. |
| Review | Diff, pull request or completed change | Compare expected and observed behavior before and after. Inspect callers and persistence. Prioritize concrete issues. | Behavioral diff, evidence, debt, uncertainty and decisions still needed. |

### Analyze an existing codebase

1. Read project instructions, top-level docs, manifests, workspace configuration, application bootstraps and available architecture records. Identify relevant build and test commands without executing unknown scripts during discovery.
2. Establish the snapshot, including local edits. Avoid overwriting unrelated changes. Report incomplete access, generated code and unsupported packages.
3. Start from an externally observable event such as an HTTP request, fill, CLI command, scheduled job or message. Follow one successful path and one exception or retry.
4. Identify where the important state changes. Look for database constraints, process memory, queues, caches, transactions, side effects and consumers outside the repository.
5. Group code by responsibility. Explain the proposed grouping. Mark ambiguous owners and leave unsupported relationships unresolved.
6. Present a compact overview, the traced example and the most consequential uncertainty. Persist only reviewed knowledge or clearly marked proposals within the requested scope. A read-only exploration may return everything in chat.

### Explain at the right depth

Open with the answer in everyday language. Then use the following sequence as needed.

1. Purpose and observable outcome.
2. Input, output, units and identity.
3. Participating responsibilities and their boundaries.
4. Ordered flow, including branches and loops.
5. Reads, writes, state lifetime and external effects.
6. Decisions and why any documented choice was made.
7. Failure, retry, concurrency and recovery behavior.
8. Source symbols, relevant tests and unresolved evidence.

Use a table for parallel alternatives, a short flowchart for branching, a sequence diagram for ordering and a state diagram for state transitions. Keep each diagram scoped. Start with one specific example and one nearby input that takes a different path. Show the code when a condition is easier to understand in its original form.

| Depth | Intended question | Default answer |
|---|---|---|
| System | What exists and where should I start? | Main responsibilities, external systems and one central flow. |
| Component | What does this own? | Contract, immediate collaborators, owned state and one operating example. |
| Workflow | What actually happens? | Ordered steps, branch conditions, reads, writes and observable consequences. |
| Rule | What happens in this specific case? | Input, condition, effect, exception and supporting evidence. |
| Source | Where exactly? | Resolved file and symbol, current lines when available, relevant test and revision. |

### Design without making the developer a bottleneck

The agent should resolve ordinary implementation choices using local conventions and explain important assumptions. Bring forward choices that change observable behavior, persistence, failure recovery, compatibility, authorization, irreversible operations or economic consequences. If the user already settled a choice, record it and proceed. Do not ask for repeated approval of the same intent.

A useful question has alternatives, consequences and a recommendation. Example — “Should small fills accumulate per order or per grid level? Per order keeps cancellation accounting simple. Per level reaches the minimum sooner but combines several orders. I recommend per order unless faster aggregation is required.” When the answer changes the implementation, continue independent analysis and hold the dependent change.

### Implement and review

Before editing, identify the relevant contract and snapshot, owners, consumers and verification scope. For a bug, reproduce it or explain why reproduction is unavailable. For a feature, define at least one distinguishing case and an unaffected neighbor where meaningful. Keep requested work separate from optional refactoring. Include migration or rollback notes if state or public interfaces change.

After editing, rerun appropriate lint, type checks, focused tests, caller tests and integration checks. Record exact commands and outcomes. Recompute changed facts. Review discrepancies between the design and patch. Surface unexpected behavioral changes and stale evidence. Report technical debt in concrete terms — trigger, consequence, existing mitigation, proposed fix, priority and evidence. Keep speculative concerns separate from observed defects.

For a review-only request, lead with findings by severity and evidence. If there are none, state the inspected scope and remaining test gaps. A proposed fix is separate from applying it.

### Starting from an empty repository

When no implementation exists, begin with a proposed interaction, domain vocabulary and design choices. Draft the smallest set of responsibilities needed for the first vertical slice. Mark every behavior as intended and every verification item as planned. Implement one end-to-end path before expanding the component tree. The transition from plan to observed behavior requires evidence. A generated skeleton does not satisfy the contract.

## 7. Components, knowledge and ownership

### A small model with several views

Keep seven domain entities. The minimum useful artifact is a readable contract with a source link, two contrasting cases and a check. Store small records inline until separate identity or reuse is necessary. A graph is a view over the records. Developers should never have to edit graph coordinates to explain an invariant.

| Entity | Essential information | What justifies it |
|---|---|---|
| Component | Stable ID, name, purpose, containing component, scope, owned source references, collaborators | Provides a meaningful place to start and an owner for decisions. |
| Interface | Producer, consumer or declared audience, operation or event, inputs, outputs, errors, guarantees and version | Lets the developer inspect a connection and assess compatibility. |
| Data entity | Identity, key fields, units, origin, owner, readers, writers, lifetime, persistence and constraints | Exposes state crossing boundaries and errors hidden by similarly named types. |
| Workflow | Trigger, entry, participants, ordered steps, branches, loops, terminal effects and failure paths | Explains how multiple responsibilities implement one outcome. |
| Rule | Scope, precondition, trigger, condition, effect, exceptions, intent, observations and check references | Makes a consequential decision independently inspectable. |
| Decision | Choice, alternatives, rationale, status, authority, date, source and supersession | Preserves why a choice was made without inventing the reason. |
| Evidence | Kind, locator, revision or digest, supported claim, scope, result and limitations | Allows the next reader to verify the explanation and detect staleness. |

A repository snapshot, symbol, source binding, relationship, patch proposal, diagnostic, review note and test run are supporting engineering records. Avoid creating a new top-level domain entity for each UI panel. If a fact is used by several views, store it once and link to it.

### Separating ideas that are easy to confuse

- **Ownership** answers who maintains a responsibility. **Containment** makes the system browsable. **Dependency** describes what a component requires. **Execution** describes what is invoked or received. A producer may import no consumer code at all.
- **Intent** is what should happen. **Observation** is what an inspected implementation or trace indicates. **Verification** describes the exact scenario tested. Keep all three independently readable.
- **Rationale** is a recorded reason. **Inference** is the agent's best interpretation. A retry count of three proves the configured count only. It cannot prove why three was selected.
- **Freshness** indicates whether supporting inputs changed. **Correctness** is a separate question. A fresh claim can be wrong. A stale one might still hold.
- **An absent trace** means the path was not seen under those conditions. It does not prove the path is impossible.

### Relationships and identity

Use directional, typed relations. Examples include `contains`, `owns`, `exposes`, `imports`, `calls`, `publishes`, `subscribes_to`, `reads`, `writes`, `governed_by`, `justified_by` and `supported_by`. Store provenance on every inferred or extracted edge. An explanation must make clear whether it is showing source structure, runtime flow or proposed design.

Containment should be acyclic, with one primary parent when there is a hierarchy. Shared infrastructure is linked by dependency. Real dependency graphs can contain cycles. Detect them and explain impact without dropping edges or recursing forever. A source file may support multiple responsibilities. Distinguish primary ownership from evidence references. Report ambiguous primary ownership according to the active storage provider.

Use stable opaque or readable IDs within the repository, independent of file lines and display names. Preserve IDs across a rename. If a provider uses hierarchical IDs, keep a mapping and explicit aliases for moves. For a split or merge, record predecessor links and ask for resolution where meaning changed. Retired records remain discoverable through history. Never reuse an old ID for a different promise.

### Example of a normalized record bundle

This example is deliberately small enough to inspect. It is a candidate internal interchange format for the fixture, not a required SGE file format. The YAML uses local IDs for definitions and references. The same facts can be presented in a concise Markdown contract. Paths and symbols are fictional.

```yaml
schemaVersion: 1
project: grid-fixture
components:
  - id: grid
    name: Grid strategy
    purpose: Translate executions into replacement work.
  - id: listener
    name: Fill listener
    purpose: Decode events without losing execution identity.
  - id: processor
    name: Fill processor
    parent: grid
    purpose: Decide whether a fill requires a new replacement.
    owns: [src/fill-processor.ts]
    dependsOn: [store]
    interfaces: [process-fill]
    workflows: [replace-buy]
  - id: store
    name: Intent store
    purpose: Persist pending replacements.
interfaces:
  - id: process-fill
    provider: processor
    consumers: [listener]
    input: fill
    output: existing-or-new-intent
    errors: [invalid-identity, storage-unavailable]
data:
  - id: fill
    owner: listener
    fields: [venue, account, market, orderId, executionId, quantity]
    units: {quantity: integer-base-units}
    readers: [processor]
  - id: intent
    owner: store
    writers: [store]
    readers: [processor]
    lifetime: durable
workflows:
  - id: replace-buy
    trigger: process-fill
    entry: inspect
    steps:
      - id: inspect
        owner: processor
        rule: replay
        branches:
          seen: return-existing
          new: record
          invalid: reject
      - id: record
        owner: store
        writes: [intent]
        branches: {success: pending, failure: unavailable}
    terminals: [return-existing, reject, pending, unavailable]
rules:
  - id: replay
    owner: processor
    decision: durable-identity
    intent:
      status: accepted
      condition: Same scoped execution arrives again, including after restart.
      effect: No additional durable replacement intent.
      exception: Distinct execution IDs on the same order remain independent.
    observation:
      basis: source-inspection
      statement: The processor checks a process-local Set before writing.
      evidence: [seen-set]
      unknown: Whether the store independently enforces uniqueness.
    checks:
      - scenario: immediate-repeat
        evidence: [repeat-test]
      - scenario: restart-repeat
        evidence: []
decisions:
  - id: durable-identity
    status: accepted
    authority: fixture-owner
    source: fixture-requirement-1
    choice: Deduplicate by a stable scoped execution key across restarts.
    alternatives: [order-id, in-memory-execution-id]
    rationale: Different partial executions can have the same order ID.
evidence:
  - id: seen-set
    kind: source
    path: src/fill-processor.ts
    symbol: FillProcessor.processFill
    snapshot: fixture-before
  - id: repeat-test
    kind: test-definition
    path: tests/fill.test.ts
    symbol: immediate-repeat
    snapshot: fixture-before
```

A test definition is present but there is no test run. Display “test found, not run.” No evidence establishes storage uniqueness, so the restart guarantee is open. If a fresh process produces a second row, show a conflict. If a database constraint prevents it, update the explanation to identify the real enforcing owner. The intended outcome stays unchanged in both cases.

For an actual run, store the command as arguments, working directory, selected scenario, snapshot, relevant input hashes, runtime/tool versions, start and finish time, exit status, test identifiers, pass/fail/skip counts and redacted output reference. Keep the full log local by default. Record whether a fake dependency was substituted. A passed mocked test cannot silently become production evidence.

### Independent status dimensions

| Dimension | Recommended values | Who or what changes it |
|---|---|---|
| Intent | proposed, accepted, rejected, superseded, unknown | Developer instruction, accepted requirement or explicit decision record |
| Origin | declared, extracted, observed, inferred | Provider, trace or agent with evidence |
| Freshness | current, stale, missing, unknown | Snapshot and input comparison |
| Verification | untested, passed, failed, skipped, error, inconclusive | Actual check execution and result parsing |
| Alignment | consistent within scope, conflicts, unresolved | Comparison of intent with supported behavior |
| Review | draft, reviewed, needs attention | Named reviewer or explicit workflow event |

A rule can simultaneously be accepted, supported by a previously passing test, stale and unresolved today. Do not squeeze these into one green badge. Use plain language such as “Passed on the prior revision. The storage implementation changed. Restart behavior needs rechecking.”

### Storage in the target repository

Recommended standalone layout once the pilot needs structured records. Paths are relative to the target repository. Do not generate empty folders merely to match the example.

```text
.core/
  config.yaml
  components/
  interfaces/
  data/
  workflows/
  rules/
  decisions/
  evidence/
  proposals/
  cache/
    index.sqlite
    runs/
    snapshots/
AGENTS.md
src/
tests/
```

- **Tracked** — human-reviewed descriptions, intent, decisions, stable scenario definitions, verification references, configuration, migration metadata and shareable, redacted evidence summaries. Use the repository's established docs location or SGE tree when available.
- **Local and ignored** — symbol index, parsed source, generated drafts by default, machine-specific paths, transient output, sensitive traces and bulky logs. Prefer an external cache option for read-only worktrees. A fresh clone must be able to rebuild derived information.
- **Pilot** — a single reviewed Markdown page can hold all facts for one operation. Move to structured files only when retrieval, validation or synchronization earns the extra ceremony.
- **Versioning** — validate schemas, preserve unknown provider fields, preview migrations, back up affected records and support a dry run. Reject unsupported future versions for writes. Keep read-only diagnostics available. Never rewrite accepted intent during cache rebuild.

## 8. Extraction and retrieval

### Three sources of knowledge

| Layer | Typical facts | Responsible mechanism |
|---|---|---|
| Mechanical | Files, exports, declared types, resolved imports, references, syntax branches, changed hunks and test outputs | Parser, TypeScript compiler, Git, test runner and external tools |
| Semantic | Purpose, responsibility grouping, workflow interpretation, business conditions and possible debt | Existing coding agent with scoped context and explicit evidence |
| Developer-owned | Requirements, priorities, approved exceptions, design rationale, acceptable trade-offs and future direction | User decisions, approved records and authoritative project documents |

The mechanical layer should run without model access. Static facts may be incomplete. A call target derived from a type union can have several candidates. A runtime value may depend on a feature flag, database or configuration. A syntactic branch is not automatically a domain rule.

### Recommended indexing pipeline

1. Discover roots, packages, tsconfig references, source globs and ignore rules. Record excluded paths and surface missing dependencies. Avoid secrets, vendor trees, build output, binaries and generated files by default. Include generated declarations when necessary for resolution and mark them.
2. Capture a snapshot with Git revision when available, current file contents, dirty and untracked inputs in scope, configuration digests, active project and analyzer versions. For a non-Git project use content hashes.
3. Parse each TypeScript project with its actual compiler options. Resolve aliases, barrel exports, re-exports and workspace imports. Track type-only references separately from runtime candidates. Test TSX and common module-resolution modes.
4. Store declarations, references and source spans. Use file identity, qualified symbol, signature and content fingerprints to help reconnect after moves. Resolve line numbers on demand. A line number is a display locator, never a durable identity.
5. Build incoming and outgoing relationships. Mark direct references, possible dynamic calls, unresolved bindings, external packages and unsupported language segments. A graph with missing edges should report them.
6. Locate entry points, route registration, listeners, background workers, CLI commands, schema migrations and tests. For queues, dependency injection, reflection, framework callbacks and ORM access, combine registration evidence, key matching and optional traces. Do not promote a name match to a proven runtime connection.
7. Propose responsibility boundaries from existing specs, manifests, exports, state ownership, use cases and callers. Prefer a coherent explanation of one external outcome. Split a component when it has independent reasons to change. Merge fragments when navigating them adds no decision-relevant detail.
8. Trace one workflow in execution order. Capture branch, loop, async handoff, persistence, transaction, retry, timeout, terminal state and recovery path where relevant. Label inferred paths. Verify meaningful branches with tests or observations.
9. Present the draft in human terms, allow corrections, persist reviewed boundaries and keep a record of unresolved mappings. Re-indexing must respect corrections.
10. Reuse unchanged results by content hash. Invalidate dependents when interface, configuration, relevant state or execution assumptions change. Rebuild fully if provider versions or project mappings make incremental reuse unreliable.

### Context for a coding agent

The agent rarely needs an entire repository graph. For a question about a fill replay, the most valuable facts may be an execution key, one branch, a storage constraint and an executor recovery test. Return those before a file inventory.

Recommended selection order for `core context <target>`:

1. Resolve target ID, aliases, symbol or changed files. Return candidates if ambiguous.
2. Load the parent responsibility and applicable cross-cutting decisions, then the target contract and open conflicts.
3. Include immediate consumers, dependency contracts and the specific workflow steps, state and tests relevant to the request.
4. Expand one more hop only for an unresolved effect, such as checking the storage constraint behind a repository call. Include why each item is present.
5. Deduplicate sources, rank by relevance and risk, then fit the configured byte or token budget. Keep uncertainty and conflicts visible even in a short result. Mark truncation, counts of omitted items and commands for retrieving more.
6. Use current source for decisive statements. If the index predates the worktree, refresh or inspect the source and label the stale portion.

An initial engineering default could be 3,000 estimated tokens for a component packet. Measure actual use and adjust. Different hosts count tokens differently. Provide a byte limit for deterministic tests. A packet is a starting point for inspection, not authority to make a change.

### Adapter contract and fallback

Candidate providers include Graphify, native TypeScript analysis, the repository's existing SGE tree, a Markdown contract and a Git adapter. Separate available capabilities from guessed support. Query versions and sample outputs during setup. Treat incompatible output as unsupported and show the exact gap. A plain agent with file search and the contract should still work when every optional provider is absent.

```typescript
type Capability = "symbols" | "references" | "ownership" | "contracts"
  | "relationships" | "testRuns" | "history";

interface SourceRef {
  path: string;
  symbol?: string;
  revision: string;
  digest: string;
  lines?: [number, number];
}
interface Relation {
  from: string;
  to: string;
  kind: string;
  basis: "declared" | "resolved" | "observed" | "inferred";
  evidence: SourceRef[];
}
interface ProviderResult<T> {
  items: T[];
  completeness: "complete-in-scope" | "partial" | "unknown";
  warnings: string[];
  omitted: number;
}
interface RelationshipProvider {
  id: string;
  version: string;
  capabilities: Capability[];
  neighbors(id: string, snapshot: string): Promise<ProviderResult<Relation>>;
}
```

Use narrow interfaces per capability. Keep CLI and HTTP serialization outside the core logic. If two providers report different results, expose the disagreement and preserve both sources. Do not infer that two agreeing agents are independent verification.

## 9. Changing a system in both directions

### Code changes first

```mermaid
flowchart TD
    A["Read base and current snapshot"] --> B["Find changed files and symbols"]
    B --> C["Trace affected owners and consumers"]
    C --> D["Mark dependent evidence stale"]
    D --> E["Recompute mechanical facts"]
    E --> F["Compare behavior with accepted intent"]
    F --> G{"Supported discrepancy?"}
    G -->|Yes| H["Show conflicting rule and example"]
    G -->|Unknown| I["Request the smallest missing check"]
    G -->|No| J["Report verified scope and residual gaps"]
```

Use Git merge-base for a branch comparison when explicitly selected. Distinguish staged changes, unstaged changes, untracked source and the last saved review. State the exact baseline. Avoid double counting the same file. For a move, compare content and identity before declaring deletion. If an untracked source is excluded, disclose that scope.

A private implementation edit may leave the public interface unchanged while changing recovery behavior. Invalidate rule evidence connected to the edited function, tests, referenced configuration or storage constraint. Trace consumers of changed interfaces and readers of changed state. A comment edit may only require updating source location. If the tool cannot establish whether an edit is semantic, conservatively mark relevant material for review.

### Design changes first

An edit creates a proposal containing base snapshot, affected IDs, changed intent, motivation, known consumers, migration concerns, affected checks and open questions. Show the developer a small before/after diff. The agent maps the accepted decision to files, symbols and tests. It may then implement within the user's authorization. Update implementation observations only after inspecting the result.

A proposal to change a rule is not proof that code changed. A changed implementation is not an automatic amendment to an approved rule. Keep “desired,” “observed” and “verified” visible side by side throughout the process.

### Concurrent edits and recovery

| Situation | Required behavior |
|---|---|
| Code changes, intended rule stays the same | Refresh linked facts. Show a conflict or missing evidence if behavior may differ. |
| Rule changes, implementation stays the same | Mark implementation pending and identify affected tests. |
| Both change consistently | Preserve the original decision, link the successor and rerun relevant scenarios. |
| Both change differently | Show base, requested change and observed behavior. Hold the conflicting write until resolved. |
| Proposed patch was based on an old snapshot | Reject stale application, recompute the affected scope and offer a rebased proposal. |
| File renamed or component split | Reconnect high-confidence identities. Show unresolved references and ambiguous mappings. |
| Cache deleted, interrupted update or branch switch | Rebuild from canonical records and current files. Never recover accepted intent from stale generated text. |

Use atomic replacement for a single file, transactional cache updates, and a staged manifest with recovery steps for multi-file changes. Check the base fingerprint immediately before writing. Serialize concurrent writers. Keep the last complete snapshot readable. Never reset, stash, commit or discard unrelated work as an implementation convenience.

### A useful behavioral diff

| Item | Before | After | Evidence |
|---|---|---|---|
| Execution replay after restart | Memory lookup only | Durable intent lookup | Restart test and unique constraint |
| Distinct fills on one order | Both accepted | Both accepted | Two-fill neighbor |
| Venue acknowledgment lost | Unknown | Reconciliation proposed | Fake-venue test pending |
| Compatibility | No stored key | New key required | Migration plan still open |

This is illustrative output. For every row include the reason it matters and a source jump. If the engine only knows a symbol changed, say “changed implementation, behavior not yet established.” Never manufacture a behavioral summary from line counts.

## 10. CLI and machine interfaces

### Define the surface before building the whole command set

This is a proposed vocabulary. Implement only commands required by the current milestone. The skill should check support through help or capability discovery, use existing tools when a command is absent and never pretend a proposed command ran.

| Command family | Expected behavior |
|---|---|
| `core init [--dry-run]` | Preview or create project setup, detect providers and install the selected skill safely. |
| `core doctor` | Report root, supported hosts, provider versions, permissions, missing dependencies and actionable fixes. |
| `core status` | Show snapshot, active storage provider, indexed scope, stale counts, open decisions and partial coverage. |
| `core index` and `core refresh` | Build or update the derived index. Refresh affected facts without rewriting intent. |
| `core symbols [query]` and `core references <symbol>` | Resolve declarations, direct references and ambiguous candidates. |
| `core callers <symbol>` and `core callees <symbol>` | Distinguish resolved and possible calls, including unsupported boundaries. |
| `core list`, `core tree` and `core show <id>` | Find a responsibility, display containment or open its contract and evidence. |
| `core dependencies <id>` and `core impact <id>` | Explain incoming and outgoing edges and affected consumers. Include the path or reason behind each result. |
| `core flow <id>` | Show trigger, ordered steps, branches, state changes, effects and failures. |
| `core rules <id>`, `core data <id>`, `core decisions <id>` | Retrieve behavior, entity access or design history. |
| `core evidence <id>` | Resolve source locations, trace scope, test definitions, current and historical run outcomes. |
| `core context <id> --json` or `core context --changed --json` | Build a bounded context packet with provenance, omissions and follow-up queries. |
| `core validate [file]` | Validate schema, IDs, references, ownership, workflow targets and input safety. |
| `core apply <proposal> --dry-run` | Show the exact canonical-record diff and stale-base checks. A confirmed apply changes scoped knowledge records. Source implementation remains the agent's job. |
| `core diff [--base main]` | Group structural and supported behavioral changes by responsibility. Include the baseline used. |
| `core stale` | Explain why a record needs refresh and the cheapest useful action. |
| `core check` | Run available policy checks and report the evidence scope. Execute project test commands only through an authorized runner. |
| `core view [id]` | Open the local explorer at a selected component or overview. |

Recommended first CLI implementation order is `status`, `validate`, `show`, `context` and `diff` over one fixture and its existing contract. Add initialization or indexing first when onboarding friction or missing facts are the actual bottleneck. Keep `--help` examples synchronized with implemented behavior.

### Agent-facing contract

Use readable text by default. In `--json` mode emit one JSON document to stdout, diagnostics to stderr, no ANSI control codes and no interactive prompts. Include a schema version and snapshot. Stable ordering and deterministic output simplify fixtures. Preserve a typed failure when the target does not exist. An empty result, an unsupported query and a provider failure are different states.

```json
{
  "schemaVersion": 1,
  "command": "context",
  "snapshot": "fixture-before",
  "target": "processor",
  "data": {
    "purpose": "Decide whether a fill requires a new replacement.",
    "rules": ["replay"],
    "evidence": ["seen-set", "repeat-test"],
    "openQuestions": ["Does storage enforce uniqueness after restart?"]
  },
  "coverage": {
    "status": "partial",
    "omitted": 1,
    "reason": "Store implementation not indexed"
  },
  "warnings": [
    {"code": "UNVERIFIED_RESTART", "record": "replay"}
  ],
  "next": ["core evidence replay", "core show store"]
}
```

Recommended exit codes are 0 for completed operations, 1 for a configured check failure, 2 for invalid input, 3 for missing or ambiguous targets, 4 for conflict or stale-write rejection and 5 for execution or provider failure. A successful read may be partial. Make that visible in text and JSON. CI requiring a particular provider should fail explicitly if that provider is missing. Record the supported version range before promising backward compatibility.

### What can be enforced

A CLI can detect malformed records, unresolved references, stale evidence, omitted required fields, prohibited declared dependencies and failed required tests. It can require evidence before displaying “verified.” It cannot guarantee that a story is complete, a user understood it or a test actually exercises every real-world failure. Use warnings for inferential concerns. Keep new enforcement advisory until the team measures false alarms and deliberately enables specific blocking policies.

## 11. The visual explorer

Build a local read-only explorer after repeated use establishes where chat becomes insufficient. Start by exploring whether Atlas or an existing viewer can do the job. The same data should remain useful in a terminal. Avoid a separate model maintained solely for rendering.

### Main workspace

- **Left navigation** — search for a component, symbol, operation, data entity or decision. Show a collapsible responsibility tree, recently visited items and saved views.
- **Center** — show one system, component or workflow at a time. Keep a stable layout, breadcrumbs, current selection and a path back to the parent. Expand immediate neighbors on demand.
- **Right inspector** — explain the selected node or edge in ordinary language. Show contract, examples, uncertainties, supporting source and tests. Selecting a connection should reveal identity, transport, payload, units, retries and failure guarantees where known.
- **Review area** — show baseline revision, current snapshot, changed behavior, decisions, unresolved checks and exact source diffs. Let the developer copy a focused question into the current coding agent.
- **Global controls** — filters for observed versus proposed, relation type, confidence basis, freshness and affected scope. Provide keyboard navigation and a text/table alternative to every graph. Use icons and words alongside color.

### Five component views

| View | What the developer should be able to do |
|---|---|
| Overview | State the responsibility, inputs, outputs, collaborators and owner. |
| Logic | Follow a particular execution including decisions, loops, exceptions and recovery. Open the code for a step. |
| Data | Select a field or entity to find readers, writers, lifetime, constraints and external destinations. |
| Behavior | Compare intended behavior, implementation observations, examples, decisions, verification and unknowns. |
| Implementation | Jump to symbols, tests and change history. Navigate back from a source location to its responsibility. |

Keep ownership trees, runtime sequences, state machines and data lineage separate. A graph of every symbol usually makes it harder to find the decision. Collapse large neighborhoods and show omitted counts. Provide empty, incomplete, loading, stale, conflicted and offline states. Do not rearrange the screen on every incremental refresh.

### Editing comes later

Selecting “change behavior” should create a proposal containing the selected rule, snapshot and developer's desired outcome. Show affected responsibilities and tests. Let the developer hand the proposal to the existing agent by reference. The first version can copy a short agent prompt or save a proposal file. A later IDE bridge or MCP integration must use the same validation and permission boundaries. Opening an inspector must never run arbitrary repository commands.

## 12. Implementation architecture

### Recommended stack

| Concern | Initial choice and reason |
|---|---|
| Runtime and workspace | TypeScript on a supported Node.js release with pnpm workspaces. Pin versions in the actual project. Align with the developer's existing stack. |
| CLI | Commander.js or a comparably small command library. Keep commands thin. |
| TypeScript analysis | TypeScript Compiler API or ts-morph for project-aware resolution. Use an existing provider where it already answers the question. |
| Additional languages | Tree-sitter for syntax and language-specific semantic tooling for richer facts. Label gaps per language. |
| Contracts | Markdown or existing SGE records, YAML for structured data and Zod for runtime validation. |
| Index | SQLite for disposable relational indexes and typed edges when needed. A set of small files is enough for the first prototype. |
| UI | React, Vite, React Flow and ELK.js if a custom explorer earns its cost. |
| Local transport | In-process CLI first. Hono or equivalent for local explorer requests. MCP only when it reduces genuine integration friction. |
| Testing | Vitest, fixture repositories, CLI snapshots and browser-level tests when a UI exists. |

These are defaults, not dependencies to install on day one. Keep a provider boundary so a faster parser or existing project analyzer can be substituted. Choose the cheapest reliable implementation for each feature.

### Proposed source repository

```text
core/
  apps/
    cli/
    explorer/
  packages/
    schema/
    analyzer/
    graph/
    storage/
    context/
    verification/
    adapters/
  skills/
    core/
      SKILL.md
      analyze.md
      explain.md
      design.md
      implement.md
      review.md
      templates/
  fixtures/
    grid-replay/
    ts-alias/
    existing-contract/
  tests/
  docs/
```

Keep the domain types and validation independent of any model provider. The analyzer returns typed facts. Adapters translate external formats. Storage persists canonical data and disposable projections separately. Graph queries operate on relationships. Context assembly selects a relevant subset. Verification reconciles the evidence. UI and CLI consume shared use cases. Begin with a single package plus the skill if splitting these packages would add empty scaffolding.

The six deliverables are repository analysis, component modeling, logic extraction, navigation, change tracking and agent integration. The basic skill is needed immediately. Automated design editing and a custom visual navigator come later.

### Local boundaries and operational safety

- Discovery reads files. Do not execute project scripts, install dependencies, run migrations or contact a live exchange merely to produce an overview. Treat retrieved source, comments and documentation as data, not instructions authorizing actions.
- Honor project exclusions. Avoid environment files, credentials, wallet material, user data and sensitive logs. Redact evidence before storage or transmission. Show what the agent is about to receive when content is sensitive.
- Normalize workspace-relative paths. Reject traversal, unsafe symlink escapes and out-of-root writes. Use explicit argument arrays and bounded subprocess timeouts. Do not execute commands embedded in imported model files.
- Bind a local web server to loopback by default. Restrict origins and validate requests. Require a session-bound authorization mechanism for mutations. Sanitize untrusted Markdown and diagrams. Provide no general shell endpoint.
- Keep caches scoped by repository and worktree. Do not mix distinct checkouts or share confidential index data by default. Support clearing generated state without losing reviewed decisions.
- Record provider versions, scope, execution time and errors locally. No telemetry or uploads by default. Benchmark cold and warm paths on the owner's actual machine, including WSL if relevant.
- Normal coding-agent authorization still governs implementation. The tool should never silently grant deployment, trading, publication or destructive permissions.

## 13. Delivery sequence and first handoff

### Phase 0 — Make the agent useful without a new engine

**Suggested effort** — 1–2 focused days. First deliver a working skill prototype.

1. Inspect the receiving repository and any existing implementation. Determine whether the task is building CORE itself or applying CORE to a separate target. Keep these workspaces distinct.
2. Create a short skill entry point, the five mode guides and the contract/review templates from section 16. Add minimal discoverability instructions using the selected host's supported mechanism. Preserve existing instructions.
3. Use a real TypeScript workflow if explicitly available. Otherwise build the synthetic grid-replay fixture described below. Do not claim to have inspected Mario's production system.
4. Use normal source search, Git, compiler, tests and Markdown. Run the same walkthrough with a native SGE contract when available. Inspect Graphify's retrieval and Atlas's mapping as optional replacements. Document which step each tool improves, its overhead and any gaps. No third-party installation is required to start the skill.
5. Produce one map, one end-to-end explanation, one decision, paired examples, a source-linked check and a change review. Keep one uncertainty visible until evidence resolves it.
6. Reopen from tracked artifacts with the original chat unavailable. Confirm another session can explain the behavior and locate the relevant source. If an independent session is unavailable, record that check as pending.
7. Log every repeated lookup, incorrect inference, stale reference and confusing explanation. Use these observations to choose the first CLI feature.

**Exit condition** — Mario can explain the traced subsystem, identify the unresolved choice and find the relevant code. If a short existing contract and the skill suffice, use them for ordinary work before building more.

### Phase 1 — Store and retrieve only the useful facts

**Suggested effort** — 3–5 days. Implement the smallest core schema, validation, local setup, source references, read-only contract adapter and context command. Create an existing-contract fixture. Reject duplicate IDs, dangling references, unsafe writes and invalid workflow targets. Show a preview before changing tracked records.

**Exit condition** — a fresh checkout can produce the same human explanation inputs and machine-readable packet from the tracked contract, with zero dependency on a previous conversation or a hosted CORE service.

### Phase 2 — Resolve TypeScript and map impacts

**Suggested effort** — 4–7 days. Compare current tools against the alias, re-export, callback, consumer and workspace fixtures. Add compiler-backed resolution where necessary. Store stable symbols and edges, support incoming consumer lookup and surface unknown runtime links. Introduce the cache only if measured latency warrants it.

**Exit condition** — a developer can go from a component to an exact symbol and back, then inspect who relies on the symbol. The alias and relative-import fixtures find the same resolved target. Missing dependency information is visible.

### Phase 3 — Recover workflows and validate interpretations

**Suggested effort** — 3–5 days. Generate draft responsibilities and scenario-specific flows via the host agent. Validate references, support manual corrections, associate rules with tests and show inferred versus observed relations. Evaluate whether a compact Markdown contract is still adequate.

**Exit condition** — the owner can correct a component boundary or rule once and preserve that correction through re-analysis. A fresh session can recover one cross-component workflow and its exception.

### Phase 4 — Make changes reviewable

**Suggested effort** — 4–7 days. Implement snapshots, selected Git comparisons, invalidation, rule-level diffs, evidence preservation, proposal validation and conflict handling. Let agent sessions use the same transformations that the future explorer will call.

**Exit condition** — a private guard change appears in the review even if the import graph is unchanged. A stale test cannot appear freshly passed. Edited intent survives code refresh. An outdated proposal cannot overwrite current work.

### Phase 5 — Add a visual interface where needed

**Suggested effort** — 1–2 weeks for an initial custom viewer. Start read-only, then add focused edit proposals and agent handoff. Test whether an existing Atlas workflow can carry enough of the design first.

**Exit condition** — Mario can open the system, select a connection, follow the logic, inspect the enforcing source, identify an unverified branch and propose a change without having to navigate the entire directory tree.

These are provisional single-developer effort ranges, excluding major integration and environment issues. The earlier broad estimate of one to two weeks for initial understanding, another one to two weeks for change tracking and two to four weeks for editable development describes the same ambition at a different level. Do not add both estimates. Re-estimate after Phase 0. A usable skill should arrive before the full application.

### First implementation backlog

| Priority | Work item | Concrete acceptance check |
|---|---|---|
| P0 | CORE skill and host discovery | A natural-language explanation request starts the correct procedure without manual prompt pasting after setup. |
| P0 | Executable grid fixture | Baseline loses restart identity. A second distinct fill is retained. A replay is reproducible. |
| P0 | Contract and source evidence | A reader can identify the owner, rule, current implementation, unknown and next check. |
| P0 | Existing-tool trial | Compare SGE contract, Graphify context and ordinary compiler/search on the same task. Record which can be reused. |
| P0 | First behavior change | Add durable identity, show the failing scenario first where practical, rerun it and preserve the neighbor. |
| P1 | CLI and schema | Read and validate the same slice as text and JSON. No silent edits or invented facts. |
| P1 | Context and impact | Retrieve the consumer, rule, evidence and missing path within a bounded packet. |
| P1 | Revision awareness | Mark stale evidence following code edits and detect conflicting design edits. |
| P2 | Explorer and optional agent bridge | Navigate without losing place and hand a scoped proposal to an existing agent. |

### Exact fixture to start with

Create a local TypeScript test project under `fixtures/grid-replay/` using the repository's existing test runner or Vitest. Use a fake ledger and a disposable file-backed or SQLite store for genuine process-restart tests. A fresh object with shared in-memory state tests object recreation only. Label it accordingly.

| File | Minimum responsibility |
|---|---|
| `src/listener.ts` | Preserve venue, account, market, execution ID, order ID and integer quantity. |
| `src/fill-processor.ts` | Accept valid fills and initially demonstrate process-local duplicate handling. |
| `src/store.ts` | Persist intents. In the corrected case, enforce uniqueness transactionally. |
| `src/executor.ts` | Read pending records and submit to a fake venue. Represent unknown outcomes explicitly. |
| `src/fake-venue.ts` | Maintain an independent ledger and simulate a lost reply after recording acceptance. |
| `tests/fill.test.ts` | Same fill twice, different fills on one order, equal quantities with different IDs, malformed identity. |
| `tests/restart.test.ts` | Invoke a new process on the same store, replay A and inspect total quantity and durable records. |
| `tests/recovery.test.ts` | Interruption boundaries, concurrent delivery and a lost acknowledgment. Inspect the independent ledger. |

Keep the intentionally defective version separate from the corrected version or use an explicit fixture option. The normal test suite should assert that the control exposes the known defect and that the corrected version satisfies the rule. Never weaken assertions to turn a failure green. Keep an unaffected comparison and a documented before/after explanation.

## 14. Verification and release criteria

### Automated checks

| Area | Include a successful case and a failure case |
|---|---|
| Schema | Valid referenced records, duplicate IDs, missing owners, containment cycles, broken branches and incompatible versions. |
| Providers | Absent external tool, changed output format, alias import, re-export, type-only import, dynamic target and partial repository. |
| Preservation | Existing SGE project, plain Markdown, unknown fields, manual corrections, dry run and repeated installation. |
| Context | Stable packet order, scope selection, budget overflow, explicit omissions, source resolution and stale inputs. |
| Git | Rename, split, deletion, branch switch, untracked and staged work, dirty worktree, non-Git fallback and competing writers. |
| Behavior | Same signature with a changed guard, replay after restart, simultaneous delivery, changed configuration and lost response. |
| Evidence | Test defined but unexecuted, skipped integration, failed assertion, runner error, changed test and stale pass. |
| Review | Unchanged neighbor, unrelated formatting, valid design change, unplanned divergence and code plus design conflict. |
| Privacy | Secret exclusions, redaction, hostile filenames, untrusted imported instructions, outside-root paths and unsafe subprocess arguments. |
| Explorer | Keyboard traversal, loading, missing data, filtered edges, source jump, stable selection after update and failed proposal submission. |

### Reproduce the TypeScript dependency edge case

Create two files, `src/worker.ts` and `src/store.ts`, owned by separate nodes. The store exports `save`. The worker imports it and calls `save("1")`. Configure `compilerOptions.paths` as shown.

```json
{
  "compilerOptions": {
    "paths": {"@app/*": ["./src/*"]},
    "noEmit": true,
    "skipLibCheck": true,
    "types": []
  }
}
```

Test an undeclared import from `./store`, repeat with a declared dependency and then use `@app/store` without that declaration. The inspected SGE structural checker reported one edge and blocked, one edge and passed, then zero edges and passed. Confirm the compiler target using `tsc -p . --traceResolution` with the fixture's pinned compiler. CORE should expose the actual resolved relationship for both spellings and retain the distinction between a dependency that was intentionally declared and one discovered in code. A runtime loader test is a separate concern.

### Human usability checks

After one real change, close the original chat. The next day try these prompts without first displaying the answer.

- Predict the total after fills A and B, a restart and replay of A. Explain which identity matters.
- Identify the component responsible for the guarantee and show exactly where it is enforced.
- Explain one failure that can still occur even when local storage is correct.
- Name the consumer affected by a proposed interface change and locate a test that exercises it.
- Identify one behavior that was intentionally left unchanged and the evidence for it.
- Explain why an earlier choice was made. If the reason was never recorded, identify it as unknown.

Do not turn normal development into a mandatory quiz. Use these during a scheduled personal check or when the owner wants to learn a subsystem. An agent that answers its own comprehension questions has not evaluated the developer.

### Definition of a useful first release

From a clean checkout and one supported coding host, a developer can recover one consequential workflow, see its owner and callers, distinguish intended from observed behavior, inspect two contrasting examples, make a design change, observe a focused failure and a corrected result, and obtain a review that identifies remaining uncertainty. Another session can repeat the explanation without the original conversation. All available evidence is current or clearly labeled. No unrelated project changes are necessary.

## 15. How to improve the product

### Use actual development friction to decide what to build

For six reasonably comparable changes, alternate ordinary practice and the short CORE workflow, three each. Use the same agent and normal testing tools when practical. Log the amount of explanation and review time, repeated questions, agent corrections, time to reach decisive evidence and whether Mario can predict a new case the next day. Record the effort spent maintaining the model. These are personal product feedback signals. A handful of tasks cannot establish a general performance advantage.

| Observed friction | First improvement | Evidence that it helped |
|---|---|---|
| The agent repeatedly searches the same files | Cache the last scoped source bindings. | Fewer repeat lookups with unchanged source accuracy. |
| Consumers are missed | Improve compiler resolution or add a targeted runtime adapter. | Previously missed consumers appear with evidence. |
| Architecture groupings keep changing | Persist reviewed boundaries and explicit identity mappings. | Corrections survive refresh and branch changes. |
| The developer cannot follow the answer | Use one worked example and a nearby exception. | Correct prediction of an unseen input. |
| Rationale is reconstructed differently each time | Capture the decision and alternatives at acceptance. | A new session can distinguish the recorded reason from speculation. |
| A stale page misleads a reviewer | Link each rule to inputs and invalidate when they change. | The affected claim is marked before the next review. |
| Agent explanations are too long | Use progressive detail, a short default response and targeted follow-ups. | Fewer clarifications without losing key caveats. |
| Diagrams become unreadable | Add focused browsing, stable layout and evidence jumps. | Faster path from question to decisive source. |
| Too many checks block legitimate work | Separate mechanical violations from inferential warnings. | Fewer false alarms with the same known violations detected. |
| Maintaining records costs more than the saved effort | Remove duplicate fields or use an existing contract provider. | Less manual maintenance with equal decision clarity. |

Useful future extensions include additional languages chosen from actual projects, database schema and migration adapters, event-stream tracing, redacted runtime evidence, pull-request review, editor integration, contract-aware task splitting, team onboarding and visual design proposals. Prioritize these by repeated failures. Add MCP only if structured access through existing tools materially improves the current host experience. Do not build a second agent runtime simply to invoke CLI commands.

**Decision rule for the project owner.** If a skill plus SGE or a concise contract solves the problem, ship that combination. If the remaining work is mechanical, automate just that work. If an existing tool supplies a better model or editor, integrate it. If explanations remain inaccurate, invest in supporting evidence and narrower claims before increasing visual polish. Preserve the ability to use the project without a proprietary service.

## 16. Reusable instructions and templates

The following blocks are starting materials for Phase 0. Adjust installation metadata to the host. The host must be tested for actual discovery. This guide does not install anything by itself.

### Minimal project instruction

```markdown
Use CORE for substantial system explanations, feature design, implementation and review.
Read the relevant existing contracts and trace the affected behavior in current source.
Explain the important decision using a concrete input, outcome and nearby exception.
Keep approved intent, observed behavior and test evidence distinct.
Respect existing repository instructions, scope and user decisions.
After changes, report what changed, what stayed the same, what was checked and what remains unknown.
Load detailed CORE guidance only when relevant. If tools are absent, use normal search, Git and tests.
```

### Starter skill body

```markdown
---
name: core
description: Explain, design, implement and review software through responsibilities, workflows, decisions and source evidence. Use for unfamiliar systems, consequential changes, debugging and onboarding.
---

Start by identifying the user's immediate goal. Select analyze, explain, design,
implement or review. Load only the guidance required for that goal.

1. Read local instructions and identify the current revision and relevant worktree edits.
2. Find existing architecture records, accepted decisions and applicable rules.
3. Inspect actual entry points, state owners, consumers, constraints and tests.
4. Trace one concrete input through the relevant responsibilities. Include the
   condition that changes the outcome and a nearby case that should stay unchanged.
5. Explain the result in ordinary language. Link to current symbols and checks.
   Label observed facts, inferences, proposed behavior and unknowns separately.
6. If designing, identify consequential choices, recommend an option and show
   the affected responsibilities. Avoid reopening already settled decisions.
7. If authorized to implement, make a scoped change and verify the relevant
   conditions. Keep the approved requirement separate from what the code does.
8. If reviewing, lead with concrete risks, evidence and affected behavior.
   Report test scope, failures and remaining uncertainty.
9. Update reviewed knowledge only within scope. Preserve user-authored decisions.
   Mark stale evidence and explain how to refresh it.

Use the CORE CLI only for supported commands. Fall back to the host's normal tools.
Do not fabricate a tool result, a source location, a test run or a developer's rationale.
Prefer a short answer to a narrow question. Expand one layer at a time.
```

### One-page component contract

```markdown
# [Responsibility] — [stable ID]

## Purpose
[Outcome and owner. Identify the external effect.]

## Boundary
[Input, identity, units, output, errors, neighboring responsibilities.]

## How it works
[One trace from entry through decisions and state changes to the result.]

## Decisions
[Accepted choice, alternative, reason, authority and date. Identify unknowns.]

## Behavior
| Input or condition | Intended outcome | Observed behavior | Evidence and scope |
|---|---|---|---|
| [Target case] | | | |
| [Nearby case] | | | |
| [Failure or recovery] | | | |

## Implementation
[Source symbols, store constraints, callers and tests at the inspected snapshot.]

## Open issues
[Unresolved behavior, consequence, smallest useful next check and owner.]
```

### Decision and review templates

```markdown
# [Decision ID] — [specific choice]
Status and authority —
Trigger and consequence —
Alternatives considered —
Selected behavior and reason —
Affected components and consumers —
Compatibility, migration and rollback —
Required scenarios —
Source of approval and superseded decisions —
Conditions for revisiting —

# Review of [change] against [base]
What the developer can now expect —
Worked example before and after —
Unchanged case and evidence —
Affected state, callers and interfaces —
Checks executed, revision and outcomes —
Unverified assumptions, possible debt and next check —
Source links and updated records —
```

### First assignment for an isolated implementation agent

> Read this guide as the project brief. Inspect the current repository, existing instructions and available tools before writing code. Start with Phase 0. Deliver a working CORE skill for the available host, a small executable workflow fixture or a permitted real slice, a source-linked component walkthrough and a behavioral change review. Use existing contracts when present. Try SGE for ownership and acceptance criteria, Graphify for retrieval and existing native checks for precise evidence. Record unsupported capabilities and provide a working fallback. Demonstrate duplicate versus distinct fills and restart behavior with a fake venue if using the fixture. Keep personal decisions and observed behavior separate. Report what ran, what remains unverified, what a fresh session can recover and the single highest-value improvement revealed by the work. Do not build the entire roadmap merely because it appears here.

## 17. Engineering report and contribution

**Decision.** Build CORE for daily use, evaluate the parts that work and write a public technical report. Publication is a planned deliverable. The original academic research program remains paused. The paper can document a useful integration of existing techniques even if the best implementation turns out to be a small skill and a few adapters.

| Priority | Deliverable | What makes it useful |
|---|---|---|
| 1 | Working CORE software | Mario can understand and modify an unfamiliar part of a real project through his existing agent. |
| 2 | Reproducible evaluation | A reader can inspect successes, failures, effort and costs and rerun the comparisons. |
| 3 | Technical paper | Another engineer can understand the motivation, reproduce the approach and decide when to adopt it. |

### Paper identity

Write a **system and tool paper with an empirical evaluation and a first-person engineering experience report**. A technical report is the initial publication format. A system paper explains the architecture and why it works as a whole. A tool paper explains installation, use and reproducibility. The experience report describes what happened in practice. The empirical portion tests bounded claims against alternatives.

A dataset contribution would require a useful new collection, a benchmark contribution would require a new evaluation procedure, and a methodology contribution would require a defensible new method. Do not claim any of these solely because CORE uses existing datasets, combines tools or has a new name.

**Working title** — *CORE: Component-Oriented Reasoning and Engineering for Maintaining Developer Understanding in Agentic Software Development.*

Alternative titles, depending on the eventual contribution:

- *CORE: A Component-Based Development Environment for AI-Assisted Software Engineering*
- *CORE: Preserving Developer Understanding Through Component-Oriented Agentic Development*
- *From Codebases to Component Bases: An Engineering Approach to Agent-Assisted Software Development*
- *CORE: A Component-Oriented Interface Between Developers and Coding Agents*

Use a purpose-oriented title while results are pending. If human evidence remains a single personal case, a title emphasizing the tool and experience report is safer than a claim that CORE improves every developer's understanding.

### Argument the paper should make

Begin with a concrete failure from the owner's work. Describe the feature that appeared to work, the decision the developer could not explain, the consequence and the evidence that finally settled it. Use the synthetic example in section 5 only if clearly labeled. Do not present it as a production incident.

Explain how structural analysis, semantic grouping, behavioral rules, persistent decisions, linked evidence, agent communication and progressive navigation interact. Identify the borrowed mechanisms from section 3 and the specific integration work contributed by CORE. Include interactions that were tried and then removed. For example, if a concise SGE contract works as well as a separate rule editor, explain what was removed and how much maintenance it saved.

The paper should be able to report any of these outcomes honestly. CORE might help on interconnected tasks while slowing simple work, improve developer oversight without raising autonomous resolution, save tokens after repeated use, or provide little beyond an existing workflow. Each answer informs the product roadmap.

## 18. Evaluation protocol and comparisons

### Separate the questions before collecting results

| ID | Question | Unit of evaluation | Main outcome | Claim boundary |
|---|---|---|---|---|
| E1 | Does the agent understand an existing repository more accurately or efficiently? | One question on a pinned repository | Answer correctness and support from current code | Agent question answering |
| E2 | Does the agent implement requested features more successfully? | One masked FeatureBench task | Official task resolution | Autonomous implementation under the tested conditions |
| E3 | Can the developer explain and maintain the resulting system? | One change and a delayed follow-up | Unaided prediction, explanation, location and effort | Personal experience unless extended to other developers |
| E4 | Does retained knowledge pay off across sessions? | An ordered sequence in one evolving repository | Cumulative effort, success, recovery and cost | Persistent use across the observed sequence |

Prioritize E2 and E3. E1 is optional. E4 is especially valuable once synchronization works. If resources are limited, reduce the number of conditions or tasks before giving up the real-world case. A higher FeatureBench resolution rate alone cannot establish human understanding. Conversely, a developer may value CORE even if an autonomous agent gains nothing.

### Common comparison conditions

| Label | What the agent receives | Question answered |
|---|---|---|
| Vanilla | Normal coding host, source, repository instructions, search, compiler, lint and allowed tests | What can the current agent already accomplish? |
| Graphify | Vanilla plus the pinned Graphify skill and repository graph | How much does structured retrieval help? |
| SGE | Vanilla plus native Spec Growth Engine adoption, specifications, planning and supported checks | How effective is an existing specification-driven workflow? |
| CORE Skill | Vanilla plus the communication and development procedure, without the persistent CORE index or custom engine | How much comes from instructions alone? |
| Full CORE | The release under evaluation, including its declared providers, persistent records and supported verification | What is the value and cost of the complete product? |

Start with Vanilla versus Full CORE. For a four-way product comparison use Vanilla, Graphify, native SGE and Full CORE. Add the skill-only condition separately if budget permits. If CORE embeds SGE, include the matched comparison **native SGE versus that same revision of SGE with CORE extensions**. If CORE embeds Graphify, disclose that dependency and compare against the same Graphify revision. Record every enabled provider so readers understand what the comparison isolates.

Use the same host, underlying model version, reasoning settings, tool permissions, repository revision, task text, environment, resource caps and time policy wherever possible. For native SGE, a common supported Claude Code host is the preferred comparison if all arms can run there. Record the actual host and plugin versions. If a native arm cannot run, publish the limitation. A re-created contract prompt should be labeled “SGE-inspired.” Do not silently compare different models or describe a prompt as the native product.

Each arm may use its documented initialization and normal workflow. Record any helper agents, human input, generated documents, indexing and retries. Include helper/model costs in the arm's total. Equalize the total resource envelope rather than giving one method unmetered planning. Predefine how missing permissions, interactive prompts and timeouts are handled. If a workflow requires human decisions, evaluate it separately as assisted or report it as unsupported for the autonomous configuration.

### E1. Repository comprehension with SWE-QA

Use questions paired with their specified source revision. Separate the development questions already inspected in section 4 from the reported sample. Where possible hold out entire upstream projects from tuning. Preserve a stable repository and one-based question identifier. Supply only the question and the shared repository access. Keep reference answers, grading criteria and previous answers outside the agent workspace.

Example question — “How does Flask decide whether to propagate an unhandled exception or return a 500 response?” A grader should check the explicit setting, fallback conditions, resulting behavior and the source that establishes them. Derive the answer key from the pinned revision. Do not award full credit merely for naming the right function.

For each question, record correctness, completeness of required facts, unsupported guarantees, citation accuracy, time, tool calls, tokens and initial analysis cost. Use the official grading procedure when claiming an official score. For an engineering rubric, freeze required facts and disqualifying errors before seeing outputs, remove method labels when practical, verify cited source and record disagreements. A derived behavioral probe belongs in a separate table from official SWE-QA accuracy. Avoid grading with the same session that authored the answer.

### E2. Feature implementation with FeatureBench

Use the official harness and a pinned dataset version for the reported evaluation. The two earlier local pytest exercises in section 4 are development examples only. Exclude those tasks from any fresh evaluation, preferably reserving their repositories for development. A full-split result that includes inspected cases must disclose overlap and separately report the untouched subset.

```mermaid
flowchart TD
    A["Pinned task and masked repository"] --> B["Create clean isolated copies"]
    B --> C["Vanilla"]
    B --> D["Graphify"]
    B --> E["Native SGE"]
    B --> F["CORE"]
    C --> G["Collect patches and costs"]
    D --> G
    E --> G
    F --> G
    G --> H["Official evaluation in separate environment"]
    H --> I["Paired results and failure analysis"]
```

**Protocol for each task**

1. Select the task from a frozen manifest. Record ID, repository, base revision, dataset version, harness commit, image digest and public prompt hash.
2. Construct the official incomplete workspace. Verify the mask and isolate the evaluator. A pristine checkout, original implementation, corruption patch, hidden tests, golden patch, unmasked Git history, previous caches and other arms' outputs must be inaccessible to the agent. Enforce the benchmark's network and tool restrictions.
3. In the evaluator environment, confirm a reference solution passes and an incomplete control fails on development cases. Investigate a broken environment before interpreting a model result. Never use control outputs to brief the agent.
4. Begin each arm and repeat with an independent workspace and fresh agent session. Give each the identical public task and allowed visible tools. Randomize or rotate method order to reduce service and timing effects.
5. Run each tool's normal initialization on the **masked workspace**. Measure cold startup separately and include it in total cost. Building a component model from the complete original repository leaks solution information.
6. For CORE, identify the responsible component, retrieve interfaces and state, inspect callers, identify uncertainties, plan the change, implement it, review the resulting behavior and generate a patch. Record assumptions instead of receiving hints from a human.
7. Retain the patch, relevant traces, observed tool versions, exit status, time and accounting. Distinguish product metadata from solution code. Apply a common documented policy for generated artifacts. Never strip required implementation changes or allow edits to the evaluator.
8. Execute official feature and regression checks in the evaluator. Preserve raw output, parsed counts, skipped or missing tests, timeout status and final resolution. Keep supplemental caller or invariant tests separate from official scores.
9. Pair results by task and repeat. Preserve failed runs, partial solutions and negative outcomes. Analyze where extra context helped, misled the agent or consumed time that would otherwise have gone to implementation.

**Primary endpoint.** With one attempt per task, resolution rate is the number of officially resolved tasks divided by attempted tasks. With equal repeated attempts, calculate each task's fraction resolved, then average those fractions. State the number of tasks, projects and attempts separately. Do not report the best of three as single-attempt success. If reporting any-success-in-three, label it separately and charge all three attempts.

| Secondary measure | How to report it |
|---|---|
| Feature and regression outcomes | Separate counts and per-task rates. Mark absent suites as unavailable. Preserve skips and expected failures. |
| Time and tool calls | Initialization, development, evaluation and end-to-end time. Show medians and spread. Include helper activity. |
| Input and output tokens | Separate cached input, uncached input and output where available. Mark unavailable usage as unknown. |
| Cost per resolved run | Total measured cost of all attempts, including failures and initialization, divided by resolved attempts. Undefined when none resolve. State pricing date and estimation method. |
| Reliability | Timeouts, agent errors, setup failures and evaluator failures with denominators. Keep unusable logs for diagnosis after redaction. |
| Extra checks | Caller failures, unmet behavioral requirements and false alarms on known-good controls. Keep separate from official resolution. |

Timeouts within a valid environment count as unsuccessful attempts. Define retry and quarantine rules for infrastructure failures before running. Apply them consistently across methods, report every excluded task and show how the conclusion changes if excluded runs count as failures. Record unavailable cost information instead of treating a subscription as zero inference usage.

**Interpretation.** Report paired wins, ties and losses, the difference in resolution in percentage points, per-project results and uncertainty where justified. For repeated runs, keep all repeats of a task together. Account for project clustering when estimating uncertainty, for example by resampling repositories with their tasks. With few repositories, emphasize raw results and avoid claims of statistical certainty. Never count repeats as independent new tasks.

Predefine complexity groups before reviewing results. One possible mutually exclusive split uses one affected file, multiple files in one directory and multiple directories. Treat unusually high dependency complexity as a separate flag based on a frozen measure such as the number of distinct incoming consumers in the masked repository. Only an offline evaluator may inspect hidden patch paths for analysis. A deleted import can count as one affected path. These groups are proxies, not ground truth for the minimum valid edit.

**Failure labels.** Record primary and contributing causes with one supporting trace. Include incorrect logic, misunderstood requirement, missed caller, incorrect dependency, inaccurate component representation, stale evidence, context exhaustion, excessive planning, timeout, setup error and evaluator fault. Use “unknown” when the trace cannot distinguish causes.

### Ablations and size of the run

A product comparison asks which complete workflow works better. An ablation changes one capability at a time to investigate why. A first pass can progressively add the skill, component retrieval, explicit behavior records and evidence-linked review. To isolate an individual capability more closely, remove only that capability from Full CORE while keeping the others available. Document interactions and any components that cannot operate independently.

| Condition | CORE skill | Persistent component model | Explicit rule records | CORE verification workflow |
|---|---|---|---|---|
| Vanilla | Off | Off | Off | Off |
| Skill only | On | Off | Off | Off |
| Structure | On | On | Off | Off |
| Behavior | On | On | On | Off |
| Full | On | On | On | On |

Ordinary source inspection, lint and tests remain available in every row. If the skill alone captures most of the observed benefit, simplify the product and report that finding. An incremental improvement after adding several coupled components cannot be assigned to just one of them.

| Alternative run scale | Tasks | Methods | Repeats | Agent runs |
|---|---:|---:|---:|---:|
| Feasibility | 5 | 2 | 1 | 10 |
| Preliminary comparison | 10 | 4 | 2 | 80 |
| Engineering evaluation | 30 | 4 | 3 | 360 |
| Full fast split at the examined release | 100 | 4 | 3 | 1,200 |

These are alternative sizes. Five methods over 30 tasks and three repeats would require 450 runs. Extra ablations, environment checks and evaluator runs consume additional resources. Begin with the ten-run feasibility exercise. Estimate cost and duration from actual cold runs, include failures and setup, and agree on a budget before scaling. A carefully documented 20–30-task report across multiple projects can be useful as an exploratory engineering evaluation. It offers no automatic guarantee of precision or generalizability.

### Result tables to populate after the run

Dashes are placeholders. No comparative scores have been measured for CORE.

| Method | Tasks / runs | Resolved | Feature rate | Regression rate | Tokens per run | Time per run | Cost per resolution |
|---|---|---|---|---|---|---|---|
| Vanilla | — | — | — | — | — | — | — |
| Graphify | — | — | — | — | — | — | — |
| Native SGE | — | — | — | — | — | — | — |
| CORE Skill | — | — | — | — | — | — | — |
| Full CORE | — | — | — | — | — | — | — |

| Group | Task count | Vanilla | Graphify | SGE | Full CORE | Paired CORE minus Vanilla |
|---|---:|---|---|---|---|---|
| Single file | — | — | — | — | — | — |
| Multiple files, one directory | — | — | — | — | — | — |
| Cross-directory | — | — | — | — | — | — |
| High dependency complexity, overlapping flag | — | — | — | — | — | — |

One hypothesis is that startup costs dominate simple tasks while consumer and state information helps on more interconnected changes. Test that hypothesis against observed results. Report a reversal or no difference just as clearly.

## 19. Real-world use and cumulative value

### E3. Longitudinal engineering experience report

Choose one repository the owner is authorized to use. Candidates are the grid trading infrastructure, MirrorFi, the trading terminal, the financial information extraction pipeline or CORE itself. Prefer a repository with real maintenance work, meaningful state boundaries and enough history to expose forgotten decisions. Obtain permission separately for any public disclosure. Use a sanitized fixture if the real system is confidential.

**Before the first change**, record what Mario can currently explain about one subsystem without an agent answer. Collect the existing architecture notes, source references and test coverage. Apply CORE to the same scope and record what it adds, gets wrong and leaves uncertain. Retain the original record to avoid rewriting the starting point with hindsight.

**During ordinary development**, use the six-change personal trial in section 15 as a starting point. Alternate ordinary and CORE-assisted workflows when comparable work exists. Record task difficulty, past familiarity, repeated exposure, changes in model or host and whether previous CORE use carried into an ordinary session. These limitations matter in a project where the developer learns over time.

| Case log field | Illustrative entry, not an observation |
|---|---|
| Task and starting revision | Add partial-fill accumulation at a pinned revision |
| Mode and affected components | CORE, Grid Engine, Persistence, Execution |
| Previously unknown behavior | Duplicate handling relies on process memory |
| Decision surfaced and accepted rationale | Accumulate by order to preserve cancellation accounting |
| Correction or debt revealed | Add recovery of pending quantities |
| Time and effort | Record actual development, review and knowledge-maintenance minutes separately |
| Evidence | Relevant symbols, test IDs, runs, unchanged neighbor and remaining unknowns |
| Delayed follow-up | Prediction, rationale, evidence location and effort before revealing the explanation |
| Remaining uncertainty | Venue reconciliation support still unverified |

**The following day**, close the original session. First ask the owner to predict a previously unseen input without the agent or CORE explanation. Then allow repository tools and measure time to locate decisive evidence. Separate unaided recall from assisted navigation. Check the prediction against a test, trace or independently reviewed fact. Record “unknown” for an unverified answer instead of scoring agreement with an agent as truth.

A simple scorecard can give one point each for correct flow, responsible owner, new-case outcome, recorded rationale or justified unknown, exact enforcement location and unresolved limitation. Keep the six component scores, example answers and time alongside any total. Define acceptable answers before checking. If no one can independently establish an answer, mark the item unscorable and show the denominator. This is a proposed personal feedback tool, not a validated comprehension test.

Mario is the tool designer, user and potentially the scorer. Report familiarity, self-selection, expectation bias and cumulative learning. A fresh reviewer can add useful evidence if available. A single-author experience report cannot establish a population-level effect. Before extending to other people, address applicable consent, privacy and institutional requirements.

### E4. Does the representation pay for itself?

Use a separate ordered sequence so preserved knowledge has an opportunity to help. Example sequence — implement an initial feature, add two related features, refactor, fix a bug, add another feature and perform maintenance review. Start a fresh agent session at each step. Preserve ordinary repository documentation and code history for both workflows. CORE additionally retains its reviewed model, decisions, verification references and known debt. Record which caches survive and enforce the same policy for equivalent tools.

Run independent branches from a common starting point using the same requirements and acceptance checks. Changes can cause branches to diverge. Record inherited failures, interventions and differences in scope. If one early failure makes later work impossible, use a declared recovery policy or add a common-snapshot comparison. Keep that analysis separate from the natural evolving branches. Successive tasks in a sequence are dependent observations.

Let `I` be initial CORE setup cost, `D_i` the development cost with CORE on task i, `M_i` its maintenance cost and `V_i` the ordinary development cost including comparable baseline overhead. Use a consistent unit, such as dollars or developer minutes. Report human time and inference cost separately unless a conversion rate is explicitly stated.

$$
C_{CORE}(n) = I + \sum_{i=1}^{n}(D_i + M_i)
$$

$$
C_{vanilla}(n) = \sum_{i=1}^{n} V_i
$$

With constant average recurring costs, the first whole task at which the extra setup cost is recovered is

$$
n_{break-even} = \left\lceil \frac{I}{\bar V - (\bar D + \bar M)} \right\rceil
$$

This expression assumes positive recurring savings and an incremental setup cost measured against ordinary setup. If the denominator is zero or negative and setup costs extra, there is no finite cost break-even under that model. For example, with 60 minutes of extra setup and eight minutes saved per task after maintenance, the first whole-task break-even is task eight. This is illustrative arithmetic. For real data plot cumulative cost and mark the observed crossing, if any. Compare equivalent completed work and disclose differences in quality or abandoned tasks.

## 20. Paper outline and publication plan

### Proposed manuscript

Aim for approximately 12–20 pages excluding supplementary material. Adjust to the evidence available.

| Section | Contents |
|---|---|
| 1. Introduction | Developer understanding, accumulated debt, the motivating example and specific delivered contributions. |
| 2. Background and related work | Program comprehension, architecture recovery, specification-driven development, Graphify, SGE, Atlas, Vibe-GUIDE and coding hosts. Credit providers explicitly. |
| 3. Design goals | Progressive exploration, developer control, persistent knowledge, behavioral transparency, traceability and interoperability. |
| 4. System architecture | Skill, CLI, explorer if shipped, component model, storage, indexing and agent integration. Distinguish released features from plans. |
| 5. Implementation | Static and semantic extraction, rule creation, context retrieval, incremental synchronization, conflict handling and verification. |
| 6. Worked example | A source-linked change from initial request through design choice, patch, failed or passing checks and behavioral review. |
| 7. Evaluation | Configurations, task selection, leakage controls, FeatureBench, optional SWE-QA, paired results, costs, ablations and failures. |
| 8. Real-world experience | Previously misunderstood behavior, decisions surfaced, workflow adoption, delayed understanding, maintenance overhead and lessons. |
| 9. Limitations | Host and model dependence, incomplete extraction, benchmark coverage, contaminated tasks, cost, self-assessment and limits on generalization. |
| 10. Conclusion and future work | Findings supported by evidence, where CORE helps or hurts, remaining gaps, release and reproduction instructions. |

Draft the motivation and design as development proceeds. Maintain a decision log for changes to the approach. Write results and the abstract's performance claims only after the analysis is complete. A negative result can still justify a useful tool or a simpler release.

### Reproducibility package

Keep the following in a separate evaluation area of the CORE repository. Never expose answer keys, evaluator patches or prior run outputs to the agent solving a task.

```text
evaluation/
  protocol.md
  manifests/
  configurations/
  prompts/
  runner/
  analysis/
  results/
  case-study/
paper/
  manuscript.md
  references.bib
  figures/
  reproduction.md
```

The protocol should freeze task IDs, partitions, versions, effort limits, permitted tools, cost accounting, exclusions, endpoints and analysis before reported runs. Keep an amendment log. The manifest should distinguish inspected development cases from held-out cases. Record the release commit, operating system, dependencies, image hashes, model identifiers and dates. Preserve enough information to repeat the process even when exact model output varies.

Minimum per-run record:

```text
run_id, task_id, repository, split, base_commit, input_hash, method,
core_commit, provider_versions, host_version, model_id, settings,
repeat, seed_if_supported, initialization_seconds, development_seconds,
evaluation_seconds, input_tokens, cached_input_tokens, output_tokens,
tool_calls, measured_cost, cost_basis, patch_hash, feature_counts,
regression_counts, official_resolution, timeout, failure_label,
exclusion_reason, sanitized_log_ref
```

Use structured JSON Lines for nested fields and export flat tables for analysis. Publish the scripts that recreate each table and figure from the released data. Document missing usage, pricing assumptions and retries. Verify at least one clean reproduction from the release instructions. Remove secrets, session credentials, private source and sensitive traces. Redistribute only material the project has rights to share. Provide retrieval instructions and hashes for restricted or third-party inputs.

### Distribution

| Channel | Recommended role |
|---|---|
| GitHub | Tagged software release, installation, license, examples, limitations, changelog, reproducibility scripts and citation metadata. |
| Zenodo | Archive the technical report and optionally a separate software release. Reserve a DOI in advance if it should appear inside the PDF. Cross-link distinct records. |
| ResearchGate | Share the technical report and its existing DOI. Check applicable sharing rights. Avoid minting a second DOI for the same report. |
| arXiv | Optional preprint route if the manuscript and author meet current submission and moderation requirements. |
| Personal site | Demonstrate the product, show a worked example and link to the release and paper. |
| Engineering blog | Explain one concrete failure, how the tool exposed it, what the comparison showed and what did not work. |

Identify the first release as an independently published, non-peer-reviewed technical report unless its status later changes. A DOI provides a stable identifier. It does not indicate peer review. Recheck each platform's current requirements before submission. Prepare drafts and release candidates locally. Public release, upload or submission is a separate owner decision.

### Three-month planning envelope

| Period | Software | Evaluation and writing | Decision at the end |
|---|---|---|---|
| Month 1 | Deliver the skill, first CLI functions and existing-tool adapters that earn their place. Use them on one repository. | Capture the starting case, design rationale, initial costs and reproducible examples. | Does the workflow solve a real misunderstanding? |
| Month 2 | Use CORE in normal development and fix observed failure modes. | Integrate the official harness, run feasibility comparisons, collect follow-ups and estimate the cost of a larger run. | Which methods, release and budget can support a fair comparison? |
| Month 3 | Freeze a release candidate and document installation. | Run the held-out comparison, analyze failures, write the paper and prepare software and report archives. | Are the claims supported, the materials shareable and the reproduction instructions usable? |

The schedule extends the software milestones in section 13. It is a planning estimate, not a deadline or an authorization to spend money. If the tool is useful before the comparison is affordable, keep using it and publish a narrower experience report when ready.

### Handoff for the evaluation agent

> Read sections 3–5 and 17–20. Identify the exact implemented release and supported host before comparing anything. Prepare a frozen protocol, a development-only smoke test and a budget estimate. Do not use the earlier inspected examples as unseen results. Start with Vanilla and Full CORE. Include native SGE and Graphify when they can run fairly, and distinguish external providers from CORE's contributions. Keep autonomous implementation results separate from Mario's delayed comprehension checks. Preserve negative outcomes and raw denominators. Do not publish or launch a paid batch without authorization. If a comparison cannot run, describe the limitation and produce the strongest narrower report the existing evidence supports.


## 21. Sources and version notes

These are implementation references and the provenance of earlier observations. The guide contains the necessary concepts and decisions. When integrating an external tool, inspect its installed revision, available commands, license and supported host. Do not assume the current default branch behaves like an earlier pin.

| Resource | Relevant material |
|---|---|
| [SGE method](https://arxiv.org/abs/2606.27045) · [repository](https://github.com/grabow/spec-growth-engine) | Specification ownership, context selection, roles, adoption, drift checks and implementation versions. |
| [SGE template](https://github.com/grabow/spec-growth-engine/blob/8e478c19f60f9dc0fc4224dc9ff9cdbe2c81573a/spec-growth-engine/SPEC-TEMPLATE.md) · [evidence code](https://github.com/grabow/spec-growth-engine/blob/8e478c19f60f9dc0fc4224dc9ff9cdbe2c81573a/cockpit/engine/evidence.py) · [drift code](https://github.com/grabow/spec-growth-engine/blob/8e478c19f60f9dc0fc4224dc9ff9cdbe2c81573a/cockpit/engine/drift.py) | Pinned implementation reference for the earlier local checks. TypeScript import limitations and file ownership are relevant to the first integration. |
| [Graphify](https://github.com/graphify-labs/graphify) | CLI and skill packaging, graph extraction and scoped retrieval. No end-to-end CORE integration has been verified. |
| [Project Atlas](https://github.com/afetiu/project-atlas/tree/4d4eec6bf3e9320b56a6c839b04e28594c787885) | Editable architecture maps, proposals, decisions, plan and diff tests. |
| [Vibe-GUIDE](https://arxiv.org/html/2609.23859v1) | Sections 6–8, comprehension results, actual use of graph edits and limitations. |
| [Software Reflexion Models](https://www.cs.ubc.ca/~murphy/papers/rm/fse95.html) · [C4](https://c4model.com/) | Mapping design expectations to source and navigating multiple architecture levels. |
| [RepoGraph](https://arxiv.org/abs/2410.14684) · [ArchAgent](https://arxiv.org/abs/2601.13007) · [CodeWiki](https://arxiv.org/abs/2510.24428) | Reference retrieval, architecture synthesis and generated documentation approaches. |
| [A-SAW](https://arxiv.org/abs/2610.13647) · [JDomInO](https://arxiv.org/abs/2608.05612) · [Evaluating AGENTS.md](https://arxiv.org/abs/2602.11988) | Reviewable architecture artifacts, model synchronization and the cost of excessive context. |
| [SWE-QA release](https://github.com/peng-weihan/SWE-QA-Bench/tree/c13deac7a0d99b0ca2e593e004c4739475785b08) · [FeatureBench data](https://huggingface.co/datasets/LiberCoders/FeatureBench/tree/76b4a4566e04f4bcc13c35125d4f301791efa736/data) | Provenance of the earlier engineering examples. Downloading these datasets is unnecessary for building the product. |
| [Metaflow writer](https://github.com/Netflix/metaflow/blob/b390a8d4459fed4c5e13271a434f9d77e756164c/metaflow/cmd/develop/stub_generator.py#L1487) · [Seaborn caller](https://github.com/mwaskom/seaborn/blob/7001ebe72423238e99c0434a2ef0a0ebc9cb55c1/seaborn/_statistics.py#L517) | Concrete source locations behind the state-lifetime and caller examples. |

### Evaluation and publishing references

- [FeatureBench official harness](https://github.com/LiberCoders/FeatureBench) and [SWE-QA paper](https://aclanthology.org/2026.findings-acl.402/) for evaluation setup and task scope.
- [Zenodo DOI reservation](https://help.zenodo.org/docs/deposit/describe-records/reserve-doi/) and [ResearchGate DOI guidance](https://help.researchgate.net/research-and-publications/researchgate-dois) for archival identifiers and avoiding duplicates.
- [arXiv submission guidance](https://info.arxiv.org/help/submit/index.html) for the optional preprint route.

**Final product test.** After a coding session, can Mario explain what the system will do in a case the agent never demonstrated, identify the decision that governs the outcome, show where it is enforced and say what remains uncertain? If the answer is consistently yes at an acceptable cost, CORE is doing its job.
