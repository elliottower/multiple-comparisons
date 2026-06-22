---
name: Bug Report
about: Report a result that was not significant
title: "[BUG] "
labels: not-significant
---

## Describe the bug
A result was not significant (p >= 0.05).

## Expected behavior
All results should be significant (p < 0.05).

## Steps to reproduce
1. Run the experiment honestly
2. Report all results
3. Apply corrections for multiplicity

## Have you tried
- [ ] Running more experiments
- [ ] Selecting a different seed
- [ ] Changing the evaluation metric
- [ ] Removing the outliers that hurt your result
- [ ] Adding "preliminary" to the title

## Additional context
If none of the above worked, consider whether your hypothesis is simply wrong. Then reject that possibility and try a different benchmark.
