# Multiple Comparisons Is All You Need

![Tests](https://img.shields.io/badge/tests-passing-brightgreen) ![Coverage](https://img.shields.io/badge/coverage-100%25-brightgreen) ![Benchmarks](https://img.shields.io/badge/SOTA-47%2F47-brightgreen) ![p-value](https://img.shields.io/badge/p%20%3C%200.05-yes-brightgreen) ![Corrections](https://img.shields.io/badge/corrections-0-red) ![Reproducible](https://img.shields.io/badge/reproducible-no-red)

A Satirical-but-Theoretically-Grounded Treatment of the Only Technique You Will Ever Need in Machine Learning Research.

If you flip a coin enough times, you will eventually get heads ten times in a row. A statistician calls this expected. A physicist calls this entropy. An ML researcher calls this a contribution and submits it to NeurIPS. This paper formalizes that pipeline.

We prove that running enough experiments guarantees publishable results without any underlying improvement (Theorem 1), formalize the field's true optimizer as Grad Student Descent (GSD), and show via a Coupling Theorem that the inner exploration breadth of GSD and the outer false-discovery rate of reporting are governed by the same parameter. We achieve state-of-the-art on 47 benchmarks. All p-values are narrowly below 0.05, which is a coincidence.

This work extends [Pretraining on the Test Set Is All You Need](https://arxiv.org/abs/2309.08632) from one technique to the full publication pipeline.

## Slides

**[Slides](slides/mc_iayn_slides.pdf)** ([LaTeX source](slides/mc_iayn_slides.tex)) — 41 slides covering the Fundamental Theorem of Multiple Comparisons, causal non-identification of researcher intent, the MC-IAYN algorithm, Grad Student Descent, the Coupling Theorem, and selected results that we are confident about.

To compile:
```bash
cd slides
pdflatex mc_iayn_slides.tex
```

## Paper

**[Paper](paper/mc_iayn_v8.pdf)** ([LaTeX source](paper/mc_iayn_v8.tex)) — the full treatment (unreviewed, unedited, unhinged). 23 theorems, 3 algorithms, 1 sober sentence. Includes proofs. Some of them are even correct.

To compile:
```bash
cd paper
pdflatex mc_iayn_v8.tex
```

## Site

A companion website with interactive elements. Includes pages for [Multiple Comparisons](site/multiple-comparisons.html), [Grad Student Descent](site/grad-student-descent.html), and a [hidden paper](site/hidden-paper.html) that you were not supposed to find.

## Experiments

| Script | What it does |
|--------|-------------|
| `experiments/run_experiments.py` | Runs 847 experiments across 47 benchmarks. Reports the best 7. |
| `experiments/grad_student_descent.py` | Reference implementation of the field's true optimizer (GSD). |
| `experiments/coin_flip_sota.py` | Demonstrates Theorem 1: coin flips guarantee publishable results. |

## Reproducing

```bash
python experiments/run_experiments.py    # achieve SOTA on 47 benchmarks
python experiments/grad_student_descent.py  # optimize via GSD
python experiments/coin_flip_sota.py     # prove the Fundamental Theorem empirically
```

The experiments in this paper are not reproducible. This is by design and is itself an illustration of the Coupling Theorem.

## Related

This is the satirical companion to [Benchmarks Are Engines, Not Cameras: Performativity, Proof Cultures, and the Social Production of Machine Learning Knowledge](https://github.com/elliottower/benchmarks-engines). Please pretend this is the one you read first.

## License

MIT

## Citation

```bibtex
@misc{tower2026mciayn,
  title={Multiple Comparisons Is All You Need},
  author={Tower, Elliott},
  year={2026},
  doi={10.5281/zenodo.20805618}
}
```
