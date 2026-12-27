# Decisions

Codebase decisions approved by the owner, grouped by topic and in number order within each
group. Numbers come from the decision log; gaps are decisions still open or under review, legal or
workflow decisions, and codebase decisions recorded elsewhere (D51 in AGENTS.md, D52 in PR #98).
Where a later decision amends an earlier one, the amendment says what changed. Where the code on
`main` differs from an approved decision, the entry follows the code and names the decision that
changed it.

## Architecture

### D1 Monorepo layout

`apps/web` (Solid UI), `packages/engine` (profile schema, importer, formulas), `packages/data`
(wiki data and schemas). Dependency direction web → engine → data. Engine and data never import
Solid, DOM or Firebase.
Why: the engine must be framework-independent; three packages is the minimum that keeps data, logic
and UI separable.

### D2 Versions

solid-js 2, @solidjs/router 2, Effect 4 (`effect/Schema` for all schemas), Tailwind 4, Vite latest
stable.
Why: all were npm `latest` when the project started.

### D4 Module system

Tools are code-defined entries in a static registry (id, title, description, lazy route
component). Each user's enabled module ids live in their profile and sync. No runtime plugin
loading.
Why: the simplest registry that lets each user pick their tools.

### D5 Firebase is optional at runtime

Without `VITE_FIREBASE_*` env vars the app runs local-only, with no sign-in button.
Why: dev, CI and e2e run without a Firebase project.

### D6 Solid 2 toolchain

`@solidjs/vite-plugin` (vite-plugin-solid is Solid 1 only), `@solidjs/web` (router peer),
eslint-plugin-solid `configs/v2`. TypeScript stays on 6.x until typescript-eslint supports
TypeScript 7.
Why: the only toolchain that supports Solid 2 with our lint setup.

### D7 pnpm 12 bundled agent "skills"

Deny the agent skills shipped inside `solid-js` and `@solidjs/web`
(`pnpm approve '!solid-js' '!@solidjs/web'`).
Why: package-provided agent instructions are external content and must not steer agents.

### D8 Numbers are plain `number`

No bignum library.
Why: game notation tops out at 1e60; float64 covers 1e308.

### D16 Firebase deferred: build and test against emulators

Auth and sync work targets the Firebase Local Emulator Suite with the `demo-aiom` project id
(demo ids need no real project). Real config drops in via `VITE_FIREBASE_*` with no code change.
Why: no Firebase account or project is needed to develop or test sync.

### D18 Shared data schemas live in `@aiom/data`

Schemas that type data files (CostSpec, StatSource/StatEffect, Requirement, piecewise encodings)
live in `packages/data/src/schema/`. The engine keeps the functions and re-exports the schemas.
Why: data files must be typed by their schemas, and data can't import engine (D1).

### D31 Formulas live in their owning package

When two packages implement the same formula, keep the owning package's copy and drop the other.
Why: one implementation per formula.

### D35 Packages are bundler-consumed TS source

`@aiom/engine` and `@aiom/data` are consumed through Vite (browser) and Vitest (Node). Plain `node`
imports are not supported: relative imports have no `.ts` extension.
Why: adding extensions everywhere isn't worth it until a real Node script or CLI needs it (YAGNI).

### D37 Merge-rehearsal resolutions

- Big data tables are annotated (`: readonly T[]`), never `as const`, so lint runs on the default
  heap (see AGENTS.md).
- A data export that shares a name with a different engine function is renamed on the data side.
- Duplicate helpers across packages keep one copy and re-export it (D31).

Why: merging all early PRs together showed lint memory blow-ups and name collisions.

## Sync

### D3 Sync model

Local-first: the user doc persists in localStorage (`aiom.user`) and, when signed in with Google,
mirrors to Firestore `users/{uid}`. Conflicts resolve last-write-wins by `updatedAt`. The app works
fully offline and signed out. D19, D21 and D42 refine when local or remote wins.
Why: the simplest model that syncs phone, laptop and PC; revisit only if concurrent edits on two
devices become a real problem.

### D19 First sign-in on a device: account data wins, local copy kept

On a browser's first sign-in to an account that already has a doc, the account's doc wins whatever
the dates or its content. The replaced local doc goes into the D24 backups (reason `first-sign-in`)
unless D24 lets it go without one (never edited, or the same content). After that, last-write-wins
by `updatedAt`.
Why: plain newer-wins would let a fresh device wipe the account.

### D20 Web runtime choices

- Effect Schema in the startup bundle is accepted (~46 kB gzip; the engine needs it anyway).
- Sign-out keeps local data.
- `updatedAt` comes from device clocks, not server timestamps.
- The iOS first-tap popup block is accepted (a second tap works).
- No cross-tab live sync: a reload picks up another tab's changes.
- Firestore rules: `users/{uid}` read/write only when `request.auth.uid == uid` (D33).

Why: the engine needs Effect Schema anyway, and keeping local data on sign-out means a sign-out
never loses unsynced edits (D3's local-first model).

### D21 Sync ownership and stale-write guard

- The stored record holds the doc and its owner (`null` = never synced, or a uid) in one storage
  write, so they never disagree. "Was signed in" (`aiom.signedIn`) is tracked apart from ownership.
- Sign-in: owner `null` + account has no doc → upload (seed); owner `null` + account has a doc →
  account wins (D19); same uid → last-write-wins; other uid → account wins, or this browser starts
  empty if the account has no doc. Another account's data is never uploaded.
- A replaced local doc is backed up first when D24 says so. If that backup fails, nothing is
  replaced and sync pauses (status `paused`) with a visible warning; local edits still save when
  the browser's storage works, and each one retries the sync. A same-account doc is also marked
  `behind` (it lost by date, so a later edit must not make it win); a never-synced or other-account
  doc loses to the account's doc anyway.
- Stale offline writes are stopped by the Firestore rules (D33): `updatedAt` must increase, and
  neither the doc's nor the profile's `schemaVersion` may drop. A refused write is re-merged
  against the latest snapshot, never retried as is.
- The client never writes over or uploads a newer version's doc or profile (D42).

Why: ownership stops one account's data leaking into another; the server-side guard catches
writes the client can't see as stale.

### D24 Replaced-doc backups are a short list

`aiom.user.replaced` holds the last 5 replaced docs (owner, time, reason), newest first. A replaced
doc is backed up unless the server has it, it was never edited, or its content matches the incoming
doc (`worthKeeping` in `sync.ts`). The server has it when it is synced with its owner's account;
another account's synced doc holding a newer version's data is backed up anyway (D42), since this
build can't sign in there to read it back. Never edited means dated at the epoch with no
newer-version data. If the backup can't be written, including when browser storage is blocked, the
replacement doesn't happen and sync pauses (D21). An older single backup is upgraded to a list of
one at startup.
Why: a later replacement must not push out the only copy of earlier data.

### D42 Recovering an unreadable stored profile: download only

On a version mismatch AIOM tries to read the data, and fails only when it can't (not JSON, or
required fields missing or malformed). On failure it doesn't take in the new data and keeps what
it had. D21's write guard stays. Implemented in PR #128:

- A local doc or profile with a higher `schemaVersion` is read with the fields this build knows and
  is read-only here: a banner asks for a reload, tool settings and stat fields are disabled and
  their drafts dropped, and edits are refused. This follows the local doc, not the sync status.
- Sync never uploads newer data or writes over it: where it would upload, it holds (`hold`, sync
  status `newer`). A newer cloud doc that wins by date is pulled as usual (status `synced`) and is
  then read-only as above. Local edits dated after a newer cloud doc stay in this browser until an
  updated build syncs them.
- Firestore rules refuse lowering or dropping the profile's `schemaVersion` (missing = 0). The
  client mirrors that: where it would upload and doesn't hold, a local doc whose profile version is
  lower than the account's pulls the account's doc (backups as in D24) instead of attempting a
  refused upload.
- Newer local data is backed up before another account's doc replaces it.
- Unreadable data is never taken in. A stored doc this build can't read is copied to
  `aiom.user.unreadable` at startup, which is never written over, and the app starts empty: later
  saves replace `aiom.user`, and startup never reads the copy back. If the copy fails, or that key
  already holds different data, both keys stay as they are and the session runs in memory (warning
  `kept`). A remote doc this build can't read stays on the server as it is (sync status
  `unreadable`).
- The user page offers **Download saved data** only, `aiom.user.unreadable` included: lossless,
  stored values kept as raw JSON strings, in-memory values through `toLossless`
  (`$number`/`$toJSON`/`$object` tags). Reset, restore-from-backup and re-import are deferred to
  issue #50: a safe reset needs cross-tab locking and a server-side revision check.
- Known gap: an already-open old-build tab can still save over a newer doc another tab just stored
  (no cross-tab sync, D20).

Why: owner rule (2026-12-02): a version mismatch alone must not make data unreadable, and an old
build must never change data it doesn't fully understand.

## Profile and import

### D13 Export import is lossless

All known export fields are optional, so old and new game versions import. Unknown keys are kept
verbatim and listed. The export's `time` is read as UTC (Excel serial days); confirmed in-game.
Why: a game update must never make an export unimportable or lose data.

### D14 Profile stores the raw export text

The persisted profile is the raw export text plus manual stats and timestamps. Parsed export data
and metadata are derived on load, never stored. Per-key type mismatches become warnings; only a
broken outer shape (not JSON, no `stats` object) rejects an import. D56 adds an edits overlay; the
raw text still stays untouched.
Why: schema changes can't brick saved profiles or user-entered stats.

### D15 Stat source resolved per import

Effective value = the export value if the current export has the key, else the manual value.
Manual entry is allowed for any known stat the current export lacks. Shadowed manual values are
kept and reported. The profile envelope preserves unknown fields. D56 applies edits on top.
Why: devices running different app versions sync the same doc and must not delete each other's
data.

### D23 Profiles are always losslessly persistable; export bounds are soft

Every profile the engine returns survives JSON and Firestore: unusable stored manual values are
quarantined as JSON text; non-finite numbers are reported and dropped. Export values outside a
stat's min/max are accepted with a warning; kind violations are still rejected. Manual entry
enforces bounds as a typo guard.
Why: the export is the game's data, while our bounds are wiki-based guesses.

### D46 Clear and select picks guarded by "seen" time, not input tracking

A row's current saved value counts as seen once it has been on screen for 2 s (row mounted, not
filtered out, category open, browser tab visible; the viewport isn't checked), or once this tab
saved it itself. Clear, select picks, "Clear manual" and typed drafts (on first keystroke and on
commit) act only on a seen value; otherwise they show the conflict prompt.

- Seen state lives outside the row component (survives remounts); a reload starts with nothing
  seen.
- "This tab saved it" is recorded at the call site or from the doc the store reports it wrote
  (`UserStore.onUpdate`); never by sampling the current doc in a listener.
- A manual value hidden by the export is a separate part of the row; an import doesn't mark it
  seen.
- Prompt buttons (Use mine, Keep saved) count only a press (pointerdown, or Enter/Space keydown
  without repeat) that began at least 500 ms after that exact prompt appeared; a click with no
  tracked press counts only after the same 500 ms.
- Use mine and Keep saved act on the values the prompt shows: if another device saved a newer value
  since and the pending edit would still overwrite it, nothing is written and the prompt asks again
  with the latest value (`settleConflict`); if the pending edit now matches, or a Clear's target is
  gone, the prompt just closes.
- Tool fields (`ManualStatField`, D54) use a focus-time check instead of the seen time.

Why: input-event tracking never covered every sequence; the owner rule is "a false prompt is
acceptable, a silent clear never".

### D56 Profile views with +/- edits

The user page shows export values as grouped views (skill tree first, then other named menus) with
+/- steppers. An edit to an exported value is an overlay in the profile (`edits`, by export key and
index), applied on load so every tool sees it, marked "edited" with a reset, and cleared when a new
export is imported.

- An entry's upper bound is max(data cap, export value), since our caps are guesses (D23).
- Edits of entries this version doesn't know are kept silently.
- While the stored `edits` field has a shape this version can't read, edits and resets are refused
  until a new import. NaN edits are dropped with an issue.
- D58 sets the skill tree's look; it no longer groups skills by Obelisk Level band.

Why: players adjust values without re-exporting, and a newer export is the newer truth.

### D62 The export is right

Tools assume that an export shows correct stats at all times. Where AIOM also works a stat out
itself, the exported value wins. `statClashes` lists the differences for the stats `evaluateStat`
resolves; reporting them: issue #161.

Exports are snapshots in time: floors, drones and buffs can affect the numbers. Infer information
from other exported data that stays unaffected wherever possible, so that a correct export has as
few requirements as possible.
Why: owner rule (2026-12-03).

### D63 Oldest supported export

Code handles exports from the oldest version the project has one of, v2.2.20 (the wiki's example),
upwards. No backwards compatibility for older ones.
Why: owner rule (2026-12-03); an export nobody has can't be tested.

## Game data

### D9 Game version baseline 2.2.23

Most wiki articles state 2.2.23, so that is the data baseline. Every data file records its source
page's revid and its `{{Version}}` tag as `gameVersion`, or `null` when the page has none; values
are updated per page later. The update to 2.2.61 is tracked in issue #126.
Why: the version most sources agree on.

### D10 Wiki source-of-truth rule

When a main article and a `User:Painezor/*` data page disagree, take the main article's value and
the data page's structure (ids, json_index); list every conflict in the PR body. D25, D27 and D29
are the exceptions.
Why: articles are maintained; data pages carry the stable ids.

### D12 Stat registry lives in `@aiom/data`

Stat definitions (export and manual) are game data; the engine's profile code imports them. Later
data packages add their own manual stats there.
Why: data belongs in `packages/data` (D1).

### D22 Data files are committed output; extraction scripts stay local

The repo holds typed TS data modules with provenance, schema-decode tests and spot-check tests
against wiki-stated values. Extraction scripts stay outside the repo.
Why: no in-repo extraction pipeline until game updates make re-extraction frequent (YAGNI).

### D25 D10 exception: measured article values vs an exact formula

When an article marks its own values as measured or approximate and a formula reproduces the
article exactly elsewhere, keep the formula and list the differences.
Why: the formula is exact where the article is rounding noise (e.g. Sell prices).

### D27 Outdated-tagged main article loses to the data page

If the main article's own version tag marks a table outdated, the data page wins for that whole
table, and the PR lists it.
Why: the article itself says it is stale.

### D28 Archaeology gem tables round at every ascension

Store every ascension's gem table rounding as `round`.
Why: the `floor` on Ascension 1/2 was the cost module's default for an omitted parameter;
Module:Archaeology prices every ascension the same way.

### D29 A single value that breaks an exact pattern is a typo

If one cell breaks a pattern every other row follows exactly, use the pattern value and list it as
a suspected wiki typo. This applies only when sources disagree or one source states the value; if
every source agrees on the off-pattern value, keep it and flag it for an in-game check. Ambiguous
cases stay article-wins. Wiki links or anchors with a typo and exactly one real target are
rewritten and listed.
Why: one off-pattern cell is far likelier a typo than a game rule.

### D30 Stat names resolve through one alias registry, not by rewriting data

Data keeps the wiki's stat labels as written. A shared stat-key registry (canonical keys plus
aliases, each with its format %/x/flat) resolves labels at aggregation time; a test asserts every
effect label in `packages/data` resolves or is on an explicit unknown list. Matching is
case-insensitive. Same-named stats in different systems get distinct keys by menu. Exception:
relabel when the registry gives the wiki's label to another system's stat (Archaeology's
`Experience Gain` → `Archaeology Exp Gain`).
Why: one place to fix naming, without rewriting extracted data.

### D34 WP-F stat-key registry design

- Aliases are scoped by package for labels that mean different stats in different systems
  (`Damage`, `Attack Speed`, `Crit Chance/Damage`, event upgrades).
- "X raises item Y's effect" bonuses are owned by the item-upgrades data; duplicate lines elsewhere
  are flagged and excluded from aggregation.
- `User:Painezor/Stats` names are canonical; other names stay as aliases.
- Labels carrying per/unit/value/sign resolve via alias transforms (`per`, `minutes`, `inverse`,
  sign), not data edits.
- The registry's origin type is `StatOrigin` (not `StatSource`, which is the shared schema).

Why: keeps data as written while giving every effect one resolved key.

### D36 Rows changed by a later patch keep the current value, marked

When a page tagged at an older game version (the wiki's version, recorded per data file) shows a
value a later patch introduced, store the wiki's current value and mark the changed part with its
patch (`since: '2.2.29'`). Older values aren't stored unless the page still states them.
Why: tools can tell which values are newer than the page's tag.

### D47 Counts for `per` holders

Take a count from the export when the wiki names its unit. Skill-tree nodes = nodes at level ≥ 1
(a multi-level node counts once). Challenges completed (all tiers) and contracts completed (this
prestige) are manual stats, since the export lacks them. The Contracts tab shows the next contract,
so contracts completed = the shown number − 1. All confirmed in-game.
Why: the wiki's unit decides the count; the owner checked each reading.

## Formulas

### D11 Rounding is explicit per cost spec

The engine implements both rounding readings (round display only, round each step) as named modes.
Each cost spec states its mode; an unknown mode is flagged, not guessed.
Why: wiki modules disagree on rounding.

### D17 Engine numeric conventions

- Percent stats and thresholds are percentage points (75% → 75), as Module:StatSource stores them.
- Affordability compares with relative tolerance 1e-12.
- Non-finite budgets and levels are rejected, never treated as "unlimited".
- StatSource's `x` operator is a `times` effect resolved to an ungrouped multiply.
- Requirement `mode` defaults to AND, as Module:Requirement does.

Why: match the wiki's encoding and absorb float noise from compounding.

### D26 `+Nx` stat lines: each is its own multiplier

When totals are integrated, `+N%` lines add within one group and each `+Nx` line is a separate
multiplier. Until then data keeps the lines unresolved. D44 (b) refines this by stat kind.
Why: matches the sandbox damage model and the Bombs stats page.

### D32 Stat-listing evaluation precedence

- **Line level** (within a menu): a `+`/`×` marker tags its line; groups evaluate first. Per line,
  in order: (1) the line's value is a multiplier → multiply (`1.10x`; `+Nx` only on a stat that is
  not itself a multiplier, see D44 (b)); (2) an explicit `×` marker → multiply (on Stats/Pickaxe a
  mid-line `× +N%` is both a multiply marker and a per-level value; a line's own `×` beats a leading
  `+` join); (3) registry format percent/chance/flat → add; (4) an unmarked line adds. A menu's base
  is an add term; a list with no add terms is the product of its factors.
- **Menu level:** menus combine by their own marker, else multiply. Exceptions: chance stats'
  menus add, and menus whose article states the bonuses add across menus are marked `add` in data.
- **Stat level:** lines that "multiply everything" apply to the whole stat after menus combine.
  Marked in data: the 8th Black Hole (Banked Lootbug Cap) and the 21st Miner Skin Reward (Banked
  Freebie Cap). The Drone Cloner (Fishing Drone Capacity) is one too, pending extraction. Golden
  Transmuter's ×2 is not one of them: it is a menu-level factor (D44 (a)).
- Known exception: Comfort and Rodentia on Pickaxe Damage multiply per the sandbox formula.
- D44 amends the line and menu levels by stat kind.

Why: reproduces export values (e.g. Bar Upgrade Cost: Challenges 0.85 × Contracts 0.40 = 0.34).

### D38 Owner in-game answers

The owner resolved these in-game: Midas drone +1% per level, star auto-catch capped at 100%,
Contracts Pickaxe Crit Damage +8% per level, Rabbit −0.03x per level linear, the drone export order.
The answers are encoded in data and tests; D40 applies them and the observations reconciled later.
Why: the owner checked each value in the game.

### D40 Applying the owner's in-game answers

Numbers like #14 are the owner's in-game question numbers, not GitHub issues.

- Offline star auto-catch caps at 100%.
- A pet quest at rank r needs XP row r + 1; the requirement multiplier applies before the
  round-to-5, which has no floor first (Dino rank 6 needs 30,205 at −4%, owner in-game 2026-12-27);
  a tie rounds down, as the module's floor gives (not checked in-game).
- The Aphrodite idol upgrade is a factor 1 + 0.002·n on the Rainbow Lollipop effect (data cap 3.72;
  the engine computes the max).
- Minotaur suit level 15 is 127.5sp (D29: suits follow base × 55/96/143/196/255 at levels 11–15).
- #14 and #21 keep 5: in each, the data page plus one other source outvote the third. Both stay open
  for an in-game check. This is not a general rule; D10 still decides other conflicts.
- Unit tests encode the owner's matching observations.
- Final batch (PR #57): #38 positions stay as the repo has them (the article's layout for that row
  is wrong); #9 is settled for the formula (D25); #39 odds match (1,500 / 7,500), gilding gem costs
  stay open; #12 Archaeology level 1→2 costs 14 XP; #46 the rank + 1 rule holds at rank 0; Free
  Cherry Charges keep weight 20 after Fishing, and the later unexplained weight 0 stays in the data
  (Fishing isn't its trigger); #23, #47 and #49 stay open.

Why: turns the confirmed in-game answers into data and engine rules.

### D44 D32 amendment from the evaluator

- (a) A menu of factors only multiplies, whatever its marker. Chance menus of added chances add,
  unless the page marks the menu `×` (recorded as an optional `marker`). `=` menu markers have no
  rule yet; generators stop on them. Golden Transmuter's ×2 is a menu-level factor (its Construct
  menu holds only it), not a stat-level line.
- (b) On a multiplier stat, `+N`/`+Nx` lines add to the base whatever their menu; plain `Nx` factors
  multiply; only `%` lines form a menu's 1 + Σ.
- (b2) On a stat that is not a multiplier, `+Nx` is a factor 1 + N × level (in-game confirmed; this
  departs from Module:StatSource).
- (b3) On a multiplier stat, each `%` line in a `+`-marked menu is its own factor 1 + N/100 (fits
  both exports for Bar Craft Cost Multiplier). `×` and unmarked menus keep 1 + Σ until an export
  decides them.
- (c) A non-multiplier stat with factors but no base or add term is unresolved (unknown unit).
- (d) The curated registry format overrides `User:Painezor/Stats` where a Stats page and the
  exports disagree.
- (e) Multipliers without a stated base take base 1, per Module:StatSource (known exceptions: Bomb
  Super/Ultra/Omega Crit Damage bases).
- (f) A listing's "factored into" note (`StatListing.factoredIn`) multiplies the stat by the named
  stat, or leaves it unresolved while that stat is.
- (g) A data line counts only if a listing line in its menu names it, or pairs one for one with a
  listing line that names none of the menu's data lines (a line with a label or link that matches no
  data line qualifies); any extra data line makes the stat unresolved. Many menus pass on the count
  alone; line links (an optional `of` field) are the planned fix.

Why: these readings are the ones that reproduce real export values.

### D64 A `1.05x` can mean +5%

In many places a number like 1.05x just means a 5% increase, which adds up with the other bonuses of
the same source. So a wiki `×` doesn't prove that a line is its own factor. D26 and D32 stay the
default for stat listings. Where a tool's result depends on such a line, check it against a pair of
exports, and until then name it as an assumption in the tool's code.

- Veinseeker's suit and level bonuses to Vein Spawn Rate add up in one factor: 1 + 10% + 30% = 1.4
  at level 15, not 1.10 × 1.30 = 1.43, although the wiki marks both `×`. A pair of the owner's
  exports shows it (#148).

Why: owner rule (2026-12-03), after #148.

## Tools and UI

### D45 First real tool: star gain estimator

The first module estimates stars and super stars per hour, online and offline, plus time to a goal.
Formulas live in the engine with wiki-cited tests; the UI is a module in `apps/web`. Manual inputs:
floors cleared per minute at 1× game speed, and online/offline.

- Floor clears scale with game speed, so the engine multiplies the 1× rate by Game Speed (195/min
  seen at 4.05× is 48 at 1×). The export's Game Speed includes the world's speed penalty; the
  export's stats include buffs running at export time (D50 divides them out).
- Stars per spawn = (1 + double) × (1 + 2 × triple): double and triple roll independently and
  multiply. Super Stars per Super Star spawn = (1 + 2 × triple) × (1 + 9 × tenfold), with their own
  triple and 10× chances (30 seen in-game).

Why: our own implementation (L3); every reading above was confirmed in-game.

### D48 Tool 2: Lootbug purchase advisor scope

- For each of the 11 gem buffs, show the price and the gems it brings back, or why it can't. No
  buy/skip verdict and no thresholds.
- Price = cost − Lootbug Gem Cost Reduction. 2x Game Speed: extra freebies = duration / cooldown in
  game seconds (timers run in game time; the player's speed cancels).
- Item Chests count only the Blue Cow, labelled partial; items per chest = `chest_items_bonus`.
  Gem-Bomb-only buffs and buffs with no gems are not computed.
- Stonks counts only when the export's skill tree has the skill; no skill tree means locked, stated.
- Non-integer chest rewards round randomly; the advisor uses the average.
- D48 approved a caveat next to the 2x Game Speed and Item Chest returns: a purchase brings nothing
  when the player's 2x timer only grows, which the export can't show. The D54 rewrite removed it (no
  assumption prose), and the owner rejected restoring it as an icon (2026-12-02): it stays removed.

Why: our own implementation (L3) limited to what the export and wiki support; timer model confirmed
in-game.

### D49 Permanent buffs

A player can mark a timed buff as permanent (it always runs and its timer keeps growing). The
advisor then says buying it adds time the player won't reach: 0 gems back for 2x Game Speed, and
Item Chests' Blue Cows bring 0 too, since they add to the same 2x timer. D49 kept D48's caveat for
players who leave the flag unset; D54 removed it (see D48). D50 widens the flag to every derived
buff.
Why: the export only shows that a buff is running, not that it is permanent.

### D50 Buffs active at export, divided out and reapplied

- **Formula** (export values only): tool stats = (exported − active additions) ÷ Π active factors
  × Π permanent factors + permanent additions. Manual values are used as entered; the world speed
  penalty stays in.
- **Buff list:** derived in the engine from `@aiom/data` (lootbug timed buffs and Elixir buffs,
  merged by effect; Blue Cow joins 2x Game Speed by id). No values are copied into the engine. Only
  buffs that purely multiply or add an export stat are covered; 3x Fishing Tick Speed, items other
  than Blue Cow, and obelisk, gift and Founder buffs are left out.
- Factors not yet proven by an export or in-game check stay labelled `buff-factors`.
- **Storage:** ticks go on the saved export as `activeBuffs: { importedAt, ids }`; missing or stale
  ticks mean active = permanent. Permanent flags are manual-stat booleans in a `Buffs` category
  (`permanent_<buff id>`). No rules, sync or `schemaVersion` change.
- **Importer checklist:** manual, never pre-ticked from the export; it starts from the previous
  import's ticks plus any permanent buff.
- **Seam:** engine `toolStats(loaded)` wraps `effectiveStats`. Star gain reads it; the advisor keeps
  `effectiveStats` while no timed buff touches a stat it reads; the user page shows raw values.

Why: tools need base stats, and the export bakes in whatever buffs happened to be running.

### D54 Tools UI redesign: dashboard of modules

- **Shell:** top bar = logo, Modules button (to the explorer at `/tools`), profile. The main column
  widens to ~1600px on desktop; mobile stays one column.
- **Dashboard:** one fixed-size card per enabled module (380×520px on desktop, full width and fixed
  height on phones), body scrolls inside, header with icon, title and an expand button to
  `/tools/:id`. Each card has an error boundary.
- **One component per module**, rendered in a `@container` and adapting by container width (compact
  in a card, multi-column on its page). A separate card component only if a module needs one.
- **Module contract:** `ToolModule` has `category` (the game system) and `icon`. The explorer
  searches by title, groups by category and adds/removes per row.
- **Copy:** inputs and outputs only, no explanations or assumption prose. Inputs only for what the
  export lacks or for player targets; choices are game terms, never derived numbers.
- **Values the export lacks** are asked in the tool and saved as the shared manual stat
  (`ManualStatField`). A tool field refuses a save when the saved value changed elsewhere since
  focus; it uses that focus-time check, not the user page's D46 seen time.
- D48's partial Item Chests number and D49's permanent-buff rows show a small icon with an
  accessible label instead of text.
- **Icons:** generic UI icons from Lucide (ISC), inlined as a small local set.
- **Card order** (PR #127): previous/next buttons in each card header move it one place among the
  shown cards (`withToolMoved`); the order syncs as `enabledTools`. Arrows point up/down when cards
  stack in one column, left/right when they sit in a row; at an end the button is `aria-disabled`
  so focus stays. A card's entrance animation plays only on its first appearance.
- Card size stays fixed (owner, 2026-12-02). Deferred: a quick switcher (issue #124) and shared
  tool pieces for values several tools use (issue #125).

Why: owner request: dashboard first, less text, wider desktop layout.

### D55 Module settings and shared outputs

- A module's player choices (e.g. the star you farm, a goal) persist in the user doc under
  `toolSettings[<tool id>]` and sync like the rest. No `schemaVersion` bump: old versions keep
  unknown keys (D15).
- Each module decodes its own entry with its own schema, a top-level struct whose fields are the
  keys it owns. Schemas and defaults live in `@aiom/engine` next to the producer's output function.
  `toolSettings` stays opaque at the UserDoc boundary, so a malformed container never makes a doc
  unreadable. An unreadable entry falls back to defaults and is kept until the module writes.
- A write keeps stored keys the schema doesn't know; an `undefined` field clears its key. A save is
  refused unless the merged entry survives JSON and Firestore (no nested arrays, `''` or `__x__`
  field names, -0 or non-finite numbers) and still decodes.
- Limits (#115), checked on save: all settings together ≤ 64 KiB of JSON; ≤ 20 nesting levels;
  field names ≤ 64 bytes; field paths ≤ 256 bytes; ≤ 500 nodes (maps, arrays and values) across
  `toolSettings`, which keeps Firestore's 8 MiB per-doc index limit without an index exemption. A
  stored map already over budget still accepts saves that shrink it.
- Outputs other modules use are pure engine functions of (profile, that module's settings); a
  consumer calls the same function with the producer's stored settings. No pub/sub, no output
  cache.

Why: the simplest store that syncs and survives version skew; the owner kept the current limits
(2026-12-02). An index exemption would change the deploy workflows and need index-admin rights.

### D57 Star gain v2: unlocked floors and stars

Floors reached before a prestige count as unlocked for Ctrl+F; unlocked floors are inferred from
worlds unlocked, current floor and "Highest floor reached". A star at level 0 is not unlocked: the
picker lists only stars with level > 0. An unlocked star's world counts as unlocked.
Why: the player climbs back before farming, and unlocking a star needs its world's veins.

### D58 Skill tree looks like the game's

The `/me` skill tree is drawn like the in-game tree (PRs #130/#131): nodes on the data's grid
positions, with rows the data leaves empty dropped so occupied rows are spaced evenly, right-angled
connector lines (≥ 3:1 contrast), the skill's wiki icon (L9), a level/cap badge and state styles.
The tree is one Tab stop with arrow keys. Selecting a node opens a panel with its effects, unlock
requirements, caps, online-only marks and the D56 −/+ controls: beside the tree on desktop, pinned
to the bottom on tall phones. Reference screenshots stay out of the repo. Follow-ups: #133, #134.
Why: owner request.

### D59 Tool 3: best floor to farm

Pick an ore (its bar is farmed on the same floor) or a vein; the tool ranks floors with their ores,
modifiers and income against the best floor. Own implementation from the wiki (L3). D60 replaced its
Void Drone on/off.

- No "Highest floor" input. Floors go up to the last floor of the highest unlocked world, because
  the export has no highest floor reached; a player partway through that world can see floors above
  their own. D61 is the general rule.
- "Golden floor = X%" locks the chance at X, whatever the player has (in-game).
- Income is relative only: ore cards aren't in the export, and they cancel when the same target is
  compared with itself. Cards in User Stats: issue #153.
- Exports made on a floor that changes a stat the tool reads: Golden Floor Chance comes from the
  Mythic relic (`relics_array`), and the floor's multiplier on Void Portal Chance is divided out.
  For Rainbow Multi, Golden Ore Multi or Prismatic Chance, or Golden Floor Chance without
  `relics_array`, an ore asks for an export from another floor.
- Only researched veins are listed. `vein_researched_array` and `vein_2x_spawn_array` count finished
  veins: vein i is done when the number is above i (in-game, 2026-12-03; the wiki guide says at
  least i). With none researched, only ores can be chosen. Without `vein_researched_array`, every
  vein of the unlocked worlds is listed.
- For an ore, one line says how many times better one of Bomb of Plenty and the Transmuter Bomb is
  than the other, in bars per marked rock (`≈` when they round to equal). It shows only with Bomb of
  Plenty unlocked.
- Assumption `speed-penalties-multiply`: an ore's game speed penalty and the world's multiply.
- Assumption `turned-rainbow`: an ore Bomb of Plenty turns golden rolls rainbow like any golden one.
- One-shot mechanics and a gold target are left out: issue #137.

Why: owner request; the limits are what the export doesn't show.

### D60 Best floor tool: drone sets, ore/vein toggle, icons

- **Drones:** every floor is rated with the best set of owned drones that fits `drone_count`. Ties
  go to the smaller set, so only a kept Elixir Drone in the best set may add nothing. The best floor
  also lists up to three next best sets, skipping any that earns no more than a smaller part of it,
  and the best one with the Void Drone flipped when there is one, even if the Void Drone adds
  nothing in it.
- A drone is owned when the export's suit array says so or it is equipped.
- Candidates are the owned drones that change income. Ores: Chain, Elixir, Void, Prism, Minotaur.
  Veins: Veinseeker, Elixir, Void, Minotaur. Chain gives nothing for veins, because floor
  multipliers don't affect them. Clearing speed isn't modelled (issue #137).
- Every drone in a set counts as equipped and fueled, at the export's suit level and fuel grade: a
  "best" calculation assumes fuel wherever it is better. Showing that assumption: issue #151. The
  effects of the drones equipped at export are taken out of the exported stats first. A missing
  suit level or fuel grade counts as 0.
- An unfueled Void Drone still opens portals by its chance; they give the Void Portal Base
  Multiplier (e.g. 1.1x), and fuel raises the multiplier (in-game, 2026-12-03).
- Void Portal Chance is worked out when the Void Drone was off at export: 10% + 2% per suit level +
  the sources the export shows. Rainbow Rift's passive effect isn't in the export and is left out.
  Void Portal Multi is worked out, with fuel, when the drone was equipped without fuel and no value
  is typed: the project has no export made that way, so what the stat holds then is unknown.
- Elixir counts by the average uptime of 2x Ore, 3x Vein Spawn Rate and 2x Game Speed; a buff marked
  permanent adds nothing. Working out which buffs it keeps running: issue #155.
- A rock is a vein at most 100% of the time, so once the vein spawn chance reaches 100%, more Vein
  Spawn Rate (Veinseeker, Elixir's 3x buff) adds nothing.
- Assumption `portal-multi-per-tier`: All Void Portal Multi, and so Minotaur's bonus, multiplies
  every portal tier. Not checked in-game.
- Assumption `all-portal-multi`: All Void Portal Multi is in the exported golden portal multiplier
  too, and the base multiplier needs none.
- Assumption `minotaur-own-factor`: Minotaur's bonus to All Void Portal Multi doesn't add up with
  the coal upgrade's. Not checked in-game.
- **UI:** an ore/vein toggle, then a picker with icons and each entry's floors ("Floors 79-82").
  "Keep Elixir" always reserves a slot for an owned Elixir Drone.
- "Delta" columns show income minus the best (82.2% reads "-17.8%"); 0% reads "Best" in green.
- **Settings** are `kind`, `ore`, `vein` and `keepElixir`. The choice saved by release 11 falls back
  to the default once.

Why: owner request; the best drones depend on the floor, and the player shouldn't have to export
again with other drones equipped.

### D61 Show only what is unlocked

Tools show only what the player has unlocked, as far as the export shows it. Not yet applied
everywhere: issue #152.
Why: owner rule (2026-12-03). If an early unlock is missed, the bug report tells us what to add.

## Hosting, CI and process

### D33 Firestore rules and emulator testing

Rules: `users/{uid}` read/write only by that user; an update must raise `updatedAt` and keep or
raise both the doc's and the profile's `schemaVersion` (missing profile version = 0, D42), so a
stale offline write or an older build can't replace newer data (D21's stale-write guard); deletes
denied for everyone (a deleted doc would let a stale device re-seed); account deletion later needs a
rule change. Emulator tests run firebase-tools via `pnpm dlx` (pinned) in their own CI jobs; e2e is
served on 127.0.0.1 (the emulator sign-in iframe breaks cross-site on localhost); one emulator run
per machine (fixed ports).
Why: rules are tested without a real project, and the app never deletes.

### D39 Hosting and release flow

Firebase project `aiom-544da` (Spark plan), Firestore location `eur3`, Google sign-in, custom
domain. Everything merges to `main`; `production` holds stable releases and is the only branch CI
deploys to prod (Hosting and Firestore rules; PR previews go to the separate `aiom-preview` project,
see AGENTS.md). A release is a PR `main` → `production`, opened by the
overseer and merged by the owner. Web config comes from GitHub Actions variables `VITE_FIREBASE_*`
(public config, not secrets); the deploy credential is a GitHub secret. `.firebaserc` keeps
`demo-aiom` as default so local commands never hit production. Storage, Messaging and Analytics
config is not read.
Why: deploying is outward-facing, so only an owner-merged release reaches production.

### D41 Sign-out race loop stopped at round 3

A cancelled sign-in popup that commits an account seconds later was rated low: it needs three rare
events together, and the fix would cost a reload after every cancelled sign-in. Residual cases are
tracked in issue #46.
Why: the change was strictly better than before; the loop stops when nothing above low remains.

### D43 Clear-press review loop stopped at round 3

Remaining multi-input sequences (several inputs held at once) were rated low; issue #53 tracks
them. D46 later replaced the input-tracking approach.
Why: the change was strictly better than before; the loop stops when nothing above low remains.

### D53 CI layout and preview button

- Jobs `lint`, `test`, `e2e`, `sync` (3-shard matrix via `E2E_SHARD`, own emulators per runner),
  plus summary jobs `ci` and `emulators` that keep the required check names, always run, and fail
  unless every needed job passed; a skipped job passes only when `changes` reported a
  licence/`.txt`-only diff.
- Build and tests are skipped only when every changed file is a `LICENSE*` file (any extension) or a
  `.txt` file; ordinary Markdown changes still run them
  (`changes` diffs the PR merge commit against its first parent, or a push's before/after; if the
  diff fails, everything runs).
- Release PRs keep both push and pull_request runs as a second check before prod.
- No lint cache (type-aware rules) and no Playwright browser cache (restore costs about the same as
  the download).
- PR previews create their own deployment in a `preview-site` environment (ref = PR head, status
  `auto_inactive: false`), so one PR's deploy doesn't retire another's button.

Why: parallel jobs cut CI time while the production ruleset's check names stay stable.
