# Sample Tally

![Original two-tray numbered token illustration](site/tally.svg)

**A small exact finite-sampling workshop.** Pick distinct positions from two invented trays of six numbered tokens, inspect the mean of that selection, then enumerate every possible complete sample under two explicit designs. The distribution contains exact frequencies, not simulated observations or guessed estimates.

This is an educational mathematical model, not real survey data, statistical advice, an official estimate, confidence interval, human profiling or an assessment of any actual population.

## Run locally

No runtime dependency, account or external data service. Node 20+ runs the independent tests. Serve the site over HTTP to open the local scenario file.

```sh
npm test
python3 -m http.server 8080 --directory site
```

Visit http://localhost:8080/. A direct file URL is unsupported because sample fixtures use a local HTTP request. Browser QA needs an approved existing Chrome-family executable and test-only Playwright; see [testing](docs/TESTING.md).

## Work through the trays

1. Choose Two-tone trays, Mixed clay tokens or Uniform blanks.
2. Select an even complete sample size from 2 through 12, and choose All equal-sized subsets or Equal from both trays.
3. Select token positions using the native checkboxes. A repeated numeric value does not merge positions. The total count may not exceed the chosen size. The balanced design also caps each tray at half the chosen size.
4. An incomplete selection has a descriptive mean and signed difference from the full toy mean, but is not counted as a valid complete sample in the distribution.
5. Use Previous valid sample or Next valid sample to browse the enumerated combinations in deterministic order; this is not a random draw. Undo restores the previous accepted selection or browsed combination. Clear creates a fresh selection.
6. Inspect the exact complete-sample frequencies, expected mean, bias, standard deviation and mean absolute error. Select the complete selected mean only to inspect its own distribution bin. Filtering does not change the model totals or probabilities.

### An observable design comparison

In Two-tone trays, the six low tokens in Tray A and six high tokens in Tray B have a full mean of 5.500. With complete size four, there are 495 unrestricted subsets and 225 balanced subsets. Both design distributions have expected mean 5.500, but the unrestricted standard deviation is approximately 1.343 while the balanced design is approximately 0.428. The smaller spread comes from controlling the tray mix in this particular fictional example, not a universal recommendation. At size twelve there is one complete sample, and its mean equals the full toy mean exactly. Uniform blanks also have zero spread at every sample size because all twelve values are identical.

## Architecture

```text
invented position values + design + size
                |
        valid subset enumeration
                |
     exact counts by integer sum
         /                 \
 sample browser       distribution moments
         |
  manual/native selection
```

The pure model validates its fixed bounds, enumerates combinations and computes moments independently of the browser adapter. [Model reference](docs/MODEL.md) describes the exact unit definitions, equal-probability assumption and independent test oracle.

## Conceptual inspiration

The official [India NSO STATATHON 2026 problem announcement](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2273660&lang=1&reg=3) describes a challenge around statistical preparation, estimation and reporting. That broad topic inspired this independent finite-token teaching exercise. [Statistics Canada's data-literacy competencies](https://www.statcan.gc.ca/en/wtc/data-literacy/compentencies) provide general context for exploring and interpreting summary statistics and frequency tables. No official survey data, personal records, event submissions, challenge entrant code or AI model are used. There is no affiliation, participation, endorsement or claim of satisfying the original challenge criteria. See [provenance](docs/PROVENANCE.md) for specific boundaries.

## Verified deployment evidence

The source preview at [Sample Tally on GitHub Pages](https://brajesh31-dev.github.io/sample-tally/) was checked directly. The corrected readable-source commit [07a0bcd](https://github.com/brajesh31-dev/sample-tally/commit/07a0bcdafb26c16eefe8463e534367ab39fae9f7) passed [Pages / functional verification](https://github.com/brajesh31-dev/sample-tally/actions/runs/52296477596) and [CodeQL](https://github.com/brajesh31-dev/sample-tally/actions/runs/52296477514). Ten initial live resource checks matched the expected bytes; an unknown route returned HTTP 404.

A live interaction check observed 495 unrestricted combinations and 225 balanced combinations at size four. In both designs the expected toy mean was 5.500 and mean bias 0.000; displayed standard deviation was 1.343 and 0.428 respectively. The balanced design rejected a third Tray A token, and the first deterministic complete sample had four tokens (two from each tray), mean 4.500 and signed difference −1.000. These are observations of the fictional application, not survey results. See [testing evidence and source-format correction](docs/TESTING.md#verified-hosted-and-live-evidence) for details.

## Documentation

- [Model, exact distribution and worked examples](docs/MODEL.md)
- [Original data and cited sources](docs/PROVENANCE.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Verification and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contribution](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)

No uploads, storage, identifiers, account, AI or external submission. Refresh ends the fictional session. This source preview contains no active package or release publication workflow and conveys no separate reuse license.
