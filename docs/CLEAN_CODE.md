# Clean Code (Robert C. Martin)

Goal: someone who has never programmed reads a function top to bottom and can say what happens. The code explains itself; nothing else does. These rules are not optional and not "nice to have": code that breaks one is not done.

They hold for every project and every language. Language rules live in `CLEAN_CODE_<LANGUAGE>.md`, project rules in the project's `CLAUDE.md`. Examples use camelCase; follow your language's casing.

## No comments. Anywhere.

Not in source code, styles, tests, config, Dockerfiles, YAML or example env files.

- When you feel the need for a comment, the code isn't clear enough yet. Rename, extract a function or a named constant, or write a test whose name says it.
- A "why" that no name can carry (a framework quirk, a design measurement, a backend rule) goes into a test named after the behaviour, into the commit message, or into an ADR in `docs/adr/`. Never into the code.
- No doc comments, no section headings, no commented-out code, no TODOs (open an issue instead).
- Only tool directives stay, bare and without explanation. Generated files are never edited. Each project lists both.

## Names (ch. 2, N1–N7)

- Reveal intent: the name says why it exists, what it does and how it's used. `secondsUntilLogin`, not `t`.
- Plain, pronounceable words a non-programmer knows: `createAccount`, `isLoggedIn`, `firstMessageOfEachField`. No abbreviations, no encodings (`IUser`, `strName`), no mental mapping (`i` only as a tiny loop counter).
- No noise words that make no difference: `data`, `info`, `value`, `manager`, `object`, `tmp`, `helper`.
- No disinformation: `userList` must be a list; two names that differ must mean different things.
- No cute names, jokes or slang. `deleteMessage`, not `nukeIt`.
- Searchable: every number or string that means something is a named constant (`ACCOUNT_CREATED_MS`, not `4000`). Boundary math gets a name too: `lastPage = pageCount - 1`.
- Functions are verbs (`sendConfirmationEmail`); values, types and components are nouns (`AvatarList`); booleans are yes/no questions (`isPending`, `hasError`, `showsOverlay`).
- A name tells every side effect. A function that finds or creates is `findOrCreateChannel`, not `getChannel`.
- One word per idea across the whole project (`check` everywhere, not `check`/`validate`/`verify` for the same thing), and no word used for two ideas.
- Meaningful context comes from where a name lives (`street` inside an `Address`), not from prefixes. No gratuitous context: `AcmeUser` in the Acme project is just `User`.
- Longer scope → longer, more precise name. Domain words from the product beat technical ones.

## Functions (ch. 3, F1–F4)

- Small: a few lines, rarely more than ~15. Blocks inside `if`, `else`, `for` are one line, usually a call.
- Do one thing, on one level of abstraction. If you can extract a function with a name that isn't just a restatement, it was doing more than one thing.
- Stepdown rule (newspaper metaphor): the main function reads like a list of steps, its helpers follow right below in calling order, each one level more detailed.
- Arguments: 0 best, 1–2 fine, 3 only with a good reason; more → one object with named fields. No boolean flag arguments: write two functions. No output arguments: return the result instead of changing an argument.
- No hidden side effects. Command–query separation: a function either changes something or answers a question, never both.
- Least surprise: a function does everything its name promises and nothing more.
- No hidden temporal coupling. When B only works after A, A's result is B's argument: `showChannel(loadChannel(id))`.
- Early returns instead of nested `if`/`else`. Positive conditions (`isVisible`, not `!isHidden`). Encapsulate a condition in a named function or variable when it isn't obvious (`isFieldErrors(body)`).
- A `switch` on a kind lives in one place, at the lowest level, and hands out the behaviour (a function or a lookup table keyed by kind). Nowhere else asks "which kind is this?" again.
- DRY: the same logic twice becomes one function. The same knowledge twice too: a module that needs another module's number or rule imports it instead of repeating it.

## Error handling (ch. 7)

- Errors are typed results (ok or a named reason) or exceptions, never `null`, `-1` or magic strings for failure.
- Error handling is one thing: `try`/`catch` sits in its own function that does nothing else.
- Define errors by what the caller needs to do, not by where they came from. Translate backend and third-party errors into our own result types right at the boundary, so the rest of the code never sees a raw response or library error.
- An error says what was tried and why it failed, so the user and the log can act on it.
- Never swallow an error. An empty `catch` or a `catch` that only logs is a bug: show it, return it, or let it fly.
- Don't return `null` and don't pass `null`. When "nothing" is a normal case, return an empty list or a special-case value (`GUEST_USER`, `NO_SELECTION`) so callers need no check.
- Every outcome the user can reach is handled: loading, empty, error, success.

## Safety checks stay on (G4)

- Compiler and linter warnings mean the code is wrong, not the tool. Never silence them with casts, ignore comments or disable directives.
- Never loosen the compiler, linter or formatter config to make code pass, and never commit with `--no-verify`.
- No skipped or focused tests in a commit. A flaky test is a bug to fix, not to retry.
- Data from outside (network, URL, form, storage, files) is untrusted until a schema checks it.

## Modules, components and data (ch. 6, 10, 11)

- One module, one reason to change (single responsibility). When a file mixes jobs (form checks and backend calls), split it.
- High cohesion: what changes together lives together; a feature's files sit in its folder. A function that mostly works with another module's data belongs in that module (feature envy).
- Small public surface: export only what other modules use.
- Open for extension, closed for change: a new kind of thing (a new message type, a new step) means adding a file or an entry, not editing every `if` that knows the old kinds.
- Depend on what you own: high-level code talks to small interfaces in its own words (`sendMessage`), not to the concrete details below it, so the details can change or be swapped in tests.
- Build things once at the top, use them everywhere below: config and clients are created in one place and handed down, instead of each piece reaching out for them.
- Data or objects, never a hybrid: a plain type holds data and has no behaviour; a module with behaviour hides its data behind functions.
- A UI component shows one thing. Long markup becomes named components (`<PrivacyCheckbox />`, `<AvatarList />`), not sections.
- Logic stays out of markup and templates: compute values with named variables or functions first.
- Law of Demeter: talk to your direct neighbours, not `a.b().c().d`. Prefer data in, data out.

## Formatting (ch. 5) — the formatter handles spacing; you handle order.

- Newspaper order: the exported, high-level thing first, details below.
- Related lines stay together; a blank line separates ideas. Variables are declared right before they're used. Constants and types at the top of the file.
- Small files: aim for under ~200 lines. A file that grows past that is doing more than one job; split it.
- Follow the conventions already in the project. A new file looks like its neighbours.

## Boundaries (ch. 8)

- Wrap third-party code, the backend and platform APIs behind our own names. Their types don't leak past the wrapper.
- When a library or platform API behaves in a surprising way, pin it down with a learning test next to the wrapper, so an upgrade that changes it fails loudly.
- When the other side doesn't exist yet (an endpoint still in the works), write the interface you wish you had and fill it in later.

## Concurrency (ch. 13)

- Keep concurrent and async coordination in one named place, apart from the code that does the work or shows the result.
- An answer that arrives after a newer request, or after nobody needs it any more, is ignored or cancelled.
- Share as little changing state as possible. Prefer derived values and immutable updates over state that several places write to.
- Incoming events update state through one function per event, never by many places patching the same list.

## Tests (ch. 9, T1–T9)

- Test first (three laws of TDD): no production code without a failing test; write only enough test to fail; write only enough code to pass. Then refactor while green.
- Every bug fix starts with a failing test that shows the bug.
- Test names are plain sentences about behaviour: `"shows the backend's message when the email is taken"`. They are the documentation the code doesn't have.
- One idea per test; arrange → act → assert, readable as a story. Shared setup becomes named helpers (`mockRegister`, `apiAnswering`), a small testing language in the words of the domain.
- Test through behaviour a user or caller can see, not through private details, so refactoring doesn't break tests.
- Test the boundaries: empty, one, many, the maximum, just over the maximum, off-by-one. Where one bug was found, look for its neighbours and test them too.
- No test is too trivial to write. Every branch and every error path has a test.
- F.I.R.S.T.: fast, independent, repeatable, self-validating, timely. No real network, clock or randomness without control. Test code is kept as clean as production code.

## Simple design (ch. 12, Kent Beck's four rules, in order)

1. All tests pass. 2. No duplication. 3. Expresses intent. 4. As few functions, modules and types as possible.

## Working like a craftsman (ch. 1, 14, 17)

- Make it work, then make it right. Working code is the first draft; clean it before calling it done.
- Change in small steps and keep every test green after each one. Never refactor and change behaviour in the same step.
- Understand why the code works. Code that passes tests by trial and error isn't finished.
- Don't be arbitrary: every structure has a reason a reader can see, and the same problem is solved the same way everywhere.
- Be precise: decide what happens on every edge (empty input, slow network, double click, expired session) instead of hoping it won't happen.

## Boy Scout rule

Leave every file you touch cleaner than you found it. Delete dead code and unused exports right away.
