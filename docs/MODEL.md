# Exact finite sample design

A scenario contains two ordered arrays A and B, six integer values each between zero and ten. A position from zero to eleven identifies a token; positions zero to five belong to A, and six to eleven to B. Repeated values are not interchangeable positions. The full toy mean is the sum of all twelve values divided by twelve. No data is unknown, estimated from observations, or associated with people.

## Two hypothetical designs

The sample size n is an even integer in {2,4,6,8,10,12}. Under the unrestricted design, every size-n subset of the twelve positions is an equally likely complete sample. There are C(12,n) subsets. There is no replacement; each position appears at most once. Under the balanced design, each complete subset contains exactly n/2 positions from A and n/2 from B. Every such subset is equally likely, producing C(6,n/2) squared combinations. Since the trays have equal size and equal number selected, the plain sample mean coincides with the equal-weight average of the two tray sample means. The model does not discuss unequal strata sizes or complicated survey weights.

The recursive enumerator visits increasing position indexes. This avoids duplicate permutations of the same subset. It prunes prefixes when a tray exceeds its limit. An accepted leaf has exactly n distinct positions and, for balanced mode, exactly n/2 from each tray. The enumeration order is deterministic lexicographic order of positions. Next and Previous browse these stored outcomes, not random observations. The equal probability assumption is only a way to define the exact hypothetical distribution across all complete leaves; manual or sequential browsing is not an independent random process.

For manual selection state, each position can be toggled. Partial selections cannot exceed n, and balanced partial selections cannot exceed n/2 in either tray. A rejected change leaves state and undo history unchanged. The UI reports a descriptive mean for nonempty partial selections but explicitly excludes them from the complete-sample distribution and selected-mean filter. A complete manual selection or browsed sample belongs to the same set underlying its design.

## Distribution calculation

For each complete subset, calculate integer sum S. For a fixed n, different integer sums give distinct means S/n. Bin using exact integer sum as key so floating-point rounding cannot merge nearby means. Let N be the number of complete subsets and f(S) be the frequency of sum S. Probability for that bin is f(S)/N. All frequencies sum to N.

Define T as the sum of all subset sums, Q as the sum of their squared sums, and mu as the full toy mean. The expected mean is T/(N n). The variance across equally weighted complete means can be computed with an exact integer numerator before division:

```text
variance = (N Q - T²) / (N² n²)
```

Safe bounded integer arithmetic is possible because each subset sum is at most 120 and N is at most 924. The variance is the population variance of the finite enumeration under its specified uniform design, not a confidence interval or an estimated variance from unknown data. The standard deviation is its square root. Bias is expected mean minus mu, and mean absolute error is the average absolute value of each complete mean minus mu. For the equal-sized trays and both symmetric designs, the expected mean equals the full mean. Counts and integer sums are exact; displayed decimals are rounded numerical values. The probability column is rounded to two decimals, so displayed percentages can differ slightly from 100 when summed.

## Worked example and interpretation

Two-tone trays contains A = [1,2,2,3,3,4] and B = [7,8,8,9,9,10]. The full mean is 66/12 = 5.5. With size four, the unrestricted first lexicographic subset is positions [0,1,2,3], mean 8/4=2.0. It is a valid but low outcome. The final lexicographic subset is [8,9,10,11], mean 36/4=9.0. Neither is a random draw or statistical decision. The unrestricted distribution has 495 combinations. Balanced mode forces two from each tray, leaving 225 combinations. Its first subset [0,1,6,7] has mean 18/4=4.5. Trying to select a third A position is rejected, but selecting two A and two B completes a valid sample. The balanced spread is smaller in this specific separated fixture; the model does not assert it always beats an unrestricted design.

If every token equals five, every sample sum equals 5n and produces one frequency bin regardless of mode. If n=12, each design has a single leaf and the exact variance is zero. All scenarios are finite known arrays. These calculations are not extrapolations from real samples, statistical recommendations or a method to infer information about unknown people.

## Independent verification

A second oracle iterates every bitmask from 0 to 4095. It independently counts chosen positions in each tray and sums values for qualifying masks. It tallies exact sum frequencies and moments without using the production recursion or allowed helper. It compares all three fixture populations × six sizes × two designs, or 36 complete distributions. Across the valid leaves there are 8,910 enumerated outcomes, also checked against an independent combinatorial identity. The test also verifies closed-form finite-population variance formulas for unrestricted selection and balanced sampling: unbiased variance of the full token list divided by n with finite correction (1 - n/12), and one quarter of the sum of corrected per-tray mean variances. Further tests cover known counts, constant/census cases, repeated positions, partial mean, immutable undo, cursor wrap and invalid inputs. These tests verify the finite implementation, not any empirical survey model or broader statistical application.
