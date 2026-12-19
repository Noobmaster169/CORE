# Replacement sells after replay

Synthetic example · grid.replacement · self-reviewed · decision D1 is a fixture assumption

**Promise.** Each distinct normalized buy produces one durable local sell intent
for the same integer quantity one level higher. Retrying an identical fill after
restart preserves that intent. The fixture models one strategy with one store.

## Who owns the result?

```mermaid
flowchart LR
  Input[Buy fill] --> Decode[decode] --> Strategy[processor]
  Strategy -->|record| Store[(SQLite intents)]
  Store -->|claim pending| Executor[sendNext]
  Executor -->|submit| Venue[(Fake sell ledger)]
  Executor -->|unknown or accepted| Store
```

1. The [worker](tests/worker.ts) calls the handler returned by
   [processor](src/fill-processor.ts). [decode](src/listener.ts) rejects
   missing identity, unsafe units and invalid levels before any write.
2. For order O at level 2, A creates a pending sell of 4 at level 3.
   B on O adds 6. [openStore and record](src/store.ts) enforce uniqueness
   with one SQLite insert including both identity and work. A conflicting
   payload for a known key raises an error in durable mode.
3. The [recovery test](tests/recovery.test.ts) explicitly invokes
   [sendNext](src/executor.ts). It claims a pending row as unknown before
   calling [submit](src/fake-venue.ts). Only a returned reply marks acceptance.
   There is no background scheduler. The ledger permits duplicates so an
   accidental retry would be observable.

## D1 · Which identity survives restart?

The fixture uses venue, account, market, order and execution together.
An order alone would suppress B. A process-local Set forgets A after exit.
The control writes NULL keys and retains its Set only within one processor.
Use separate disposable databases for both modes. No migration is implemented.
Revisit before changing identity scope or introducing another strategy.

## Change review against the control

| Scenario | Control | Durable | Check |
|---|---|---|---|
| A, B then fresh process replays A | 3 rows, 14 units | 2 rows, 10 units | [restart](tests/restart.test.ts) |
| A twice in one processor | 4 | 4 | [fill](tests/fill.test.ts) |
| Two different 4-unit fills | 8 | 8 | [fill](tests/fill.test.ts) |
| Two producers delivering A | untested | 1 row, 4 units | [restart](tests/restart.test.ts) |

**Remaining risk.** Stopping after claiming work leaves zero sells. Losing a
reply after acceptance leaves one. Both appear unknown locally. The
[recovery cases](tests/recovery.test.ts) simulate these boundaries and show
no automatic resend. A sale could remain unsent indefinitely. Before adding
retries, test reconciliation by stable client ID against both ledger states.
No venue guarantees or real account behavior have been established.
