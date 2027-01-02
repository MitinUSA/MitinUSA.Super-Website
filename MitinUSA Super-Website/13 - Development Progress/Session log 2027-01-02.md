---
type: session-log
status: current
updated: 2027-01-02
---

# Session log 2027-01-02

Continues [[Session log 2027-01-01]]. Exact times and the exact order were not recorded. The owner sent no message during this part of the work. The owner's last word is still "Build remaining pages" (D-022).

## The repair for widened letter spacing was closed

- The second independent review approved it: no serious finding. What it left over, four small points and one thing outside its round, went into the first refinement pass. See [[Text spacing - results]].

## The owner's guide was written

- [[Owner's guide]] says in plain words how the site is kept true and up to date: the two versions of the site, how to confirm something, how to ask for a change, how a buyer's inquiry arrives, what never happens without the owner's yes, what the backups are for, and a short monthly routine for after the launch. The part about the web host follows when a host is chosen.
- It is number 20 of the brief's 22 deliverables. [[Deliverables status]] was brought in step.

## Refinement pass 1

The list is [[Refinement pass 1 - list]], the results are in [[Refinement pass 1 - results]].

- Sixteen repairs were made as one batch, each saved as a version of its own, each with a test that failed before the repair and passes after it. Eleven came from the security review and the search engine review, five from the review of the text spacing repair.
- One of them changes what a visitor sees: "Products" is now underlined in the top bar and in the phone menu on the pages below it.
- One repair could not be made as ordered. The new wording for the draft privacy text said that clearing the site's data in the browser removes everything the site keeps there. The builder measured that the browser still knows how far the visitor had scrolled while the tab stays open, stopped, and reported it. The director then gave a wording that matches the measurement (decision 59 in [[Stage 2 - decisions and open items]]). The text stays on hold.
- The full test run on all sixteen passed: 270 tests of the rules and tools, 29 on trial builds, 2,301 in a browser, none failed, 26.3 minutes.
- The independent review built the version before for itself and compared every page of the three builds at six window sizes. It found all sixteen points done as ordered and only the intended differences in look. It left one point to fix for upkeep (a safety check written twice, word for word) and three small ones: the "Not found" page showed the mark under "Products" in the top bar when the wrong address began with /products/; a mistyped source folder could still empty an earlier copy; a mistyped option of one building tool was ignored without a word.
- All four went back to the builder in one round.
- The builder repaired all four, each as a version of its own. A second reviewer looked at these fixes only and approved them; it left two small points about an old helper tool, which are on the list for the second pass (decision 62).
- The full test run on the fixed version passed: 271 tests of the rules and tools, 29 on trial builds, 2,305 in a browser, none failed, 26.6 minutes. Every record is still on hold (166 of 166). The draft privacy text is the one record whose wording changed.
- The notes were brought in step: the results, the list (with a new part "For the second pass"), the two review notes (each now says what has been repaired since), the deliverables table, the dashboard, and three new questions for the owner (Q-A15, Q-G3, Q-G4).
- The work was saved to GitHub once the checks before a save had printed nothing: 21 saved versions, none with a held file, a private address or a key.
- The private page "MITIN site preview 3" was updated under its same link: 44 of its 502 files replaced, 8 old ones taken away. Compared with the local copy before and with the packed copy after, file by file (decision 63).
- Fresh backups went to the owner with the hand-over.

## Two more browsers for testing

- The owner allowed it: "Install test browsers" (decision D-030 in the decision log).
- Firefox 155.0 and WebKit 26.6 were installed on the cloud machine, in a folder of their own, with the 93 free Ubuntu packages they need. Cost: $0.00. What, from where and under which license: [[Install inventory]].
- First try: Home opened in all three browsers at desktop and phone size with no error and no sideways scrolling. Firefox showed the still picture of the can, because it has no 3D graphics on this machine.
- A pilot of six of the project's own tests passed in each new browser.
- With a virtual screen Firefox has 3D graphics on this machine; without one it shows the still picture of the can.
- The browser tests were run unchanged in each new browser: Firefox 2,160 passed and 145 failed in 38.6 minutes; WebKit 1,935 passed and 370 failed in 41.0 minutes. Most failures are the tests assuming the first browser. What could be real is listed in [[Other browsers - results]].
- A builder was given part 1: make the tests fit for all three browsers, change nothing in the site, and come back with an evidenced list of real differences (decisions 66 and 67).
- The builder finished part 1 in fifteen saved versions. Nothing in the site changed. The tests now run in all three browsers by one command each, and a tool can repeat the install on a fresh cloud machine.
- Its final runs: the whole gate run passed with exit code 0 (277 tests of the rules and tools, 29 on trial builds, 2,317 in the browser, none failed, 27.7 minutes). Firefox: 2,280 passed, 34 failed. WebKit: 2,287 passed, 21 failed. Every failure that is left has its cause written down in [[Other browsers - results]].
- Two of them are real faults for a visitor and not yet repaired: in Safari's engine, products on Brands stand in the wrong place after the window changes size; in Firefox, the big lettering jumps when its font arrives.
- An independent review found the work sound and asked for one repair: a test of the page change had been switched off for Safari's engine with a reason that is not true, and can be made to work there. That went back to the builder. Eight small points are noted for part 2.
- Part 1 was saved to GitHub at the version the gate had passed on, once the checks before a save had printed nothing (decision 68).

