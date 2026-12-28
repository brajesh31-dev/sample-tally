# Verification and static deployment

Run npm test at the root. Node built-in tests require no dependency installation. The independent bitmask oracle evaluates all 36 complete distributions, exact integer sum frequencies, 8,910 valid-leaf outcomes and distribution moments. Additional comparison with closed-form finite population variance formulas verifies both sampling designs. State tests cover position identity, selection limits, partial means, undo, deterministic browsing wrap, constant and census cases. Static checks validate CSP, canonical route and local-only script. The two site modules and browser harness can be checked with node --check.

Browser QA requires an approved existing Chrome-family executable and test-only pinned playwright@1.62.1. In an approved environment with the test package installed and scripts disabled, set CHROMIUM_PATH to the existing executable, then run npm run test:browser. No installer is invoked and a missing browser fails the test. The harness starts a loopback server under /sample-tally/ on an ephemeral port. It tests both motion preferences at four widths, exact displayed counts and mean values, keyboard changes and focus retention, over-limit rejection, selected-bin filter and empty state, undo/clear, deterministic browsing, zero-spread scenarios and document overflow. It intercepts a failed local scenario request, verifies retry, then checks a real HTTP 404. Unexpected uncaught errors fail ordinary cases.

The pinned Pages workflow runs model and browser tests before uploading only site. A downstream deployment job receives the necessary permissions. Separate pinned CodeQL scans JavaScript/TypeScript and Actions. No package registry, release publication, license grant, runtime service, accounts or credentials are configured.

Troubleshooting: ensure the HTTP server points to site and scenarios.json is readable, then Retry. A rejected checkbox update signals a full sample or exceeded tray quota; deselect a position before adding another. If the selected-bin view is empty, complete a valid sample or choose All means. Changing design or size clears selections, and changing scenario resets selection and filter while retaining the design/size controls. A standard deviation of zero is expected for uniform or census cases. Next/Previous always browse valid complete combinations in a deterministic order rather than random sampling. Refresh clears all state. Do not interpret these results as confidence intervals, survey predictions or claims about real data.

## Verified hosted and live evidence

The verified readable-source baseline is commit `07a0bcdafb26c16eefe8463e534367ab39fae9f7`. The [Pages verification and deployment run 52296477596](https://github.com/brajesh31-dev/sample-tally/actions/runs/52296477596) passed at that commit, including its Node and hosted Chrome gates. The [CodeQL run 52296477514](https://github.com/brajesh31-dev/sample-tally/actions/runs/52296477514) also passed at that commit. These links record dated execution at a specific source revision, not a guarantee about future changes.

The first deployed source preview was independently checked with ten direct live resource comparisons against expected bytes; each matched. An unknown route returned HTTP 404. Actual live controls, rather than a static screenshot alone, were exercised. The following observed display values use the Two-tone trays fictional fixture and size four.

| Live operation | Observed result |
| --- | --- |
| All equal-sized subsets | 495 complete combinations |
| Unrestricted expected mean and mean bias | 5.500 and 0.000 |
| Unrestricted standard deviation | 1.343 |
| Equal from both trays | 225 complete combinations |
| Balanced expected mean and mean bias | 5.500 and 0.000 |
| Balanced standard deviation | 0.428 |
| Attempt third Tray A token while two already selected | Rejected by tray quota |
| Next valid sample after incomplete manual selection | 4/4 positions, A2/B2 |
| That complete selection's mean and signed difference | 4.500 and −1.000 |

The live results match the documented finite model. They are not observations of an actual survey population or confidence estimates. The source gate tests four viewport widths in both motion preferences and a separate fetch-failure/retry and 404 journey; the direct live checks are complementary and do not imply a separate full accessibility audit.

### Source readability correction

The previous JavaScript/TypeScript CodeQL run did not extract the four JavaScript files because its source classifier treated their long compact lines as minified. This was a source maintainability/extraction issue, not a reported security finding. The four files `site/model.mjs`, `site/app.mjs`, `tests/browser.cjs` and `tests/model.test.mjs` were reformatted as readable multiline developer source before the verified baseline. The workflow, scan configuration, model and browser assertions were not weakened or changed.

Local verification compared the full sequence of original lexical tokens (including token spellings) and parsed abstract syntax trees before and after formatting; all four matched exactly when source-position metadata was excluded. All eight original Node tests and JavaScript syntax checks passed in the reformatted copy. Direct differential execution confirmed equality of the original and reformatted output for all 36 distributions and 180 deterministic browsing transitions. The other 24 files in the previous 28-file source tree were byte-identical. The hosted CodeQL and Pages runs listed above then passed on the corrected commit.

These are specific recorded test outcomes, not a claim of perfect security, scientific validation, participant affiliation or real-world statistical performance.
