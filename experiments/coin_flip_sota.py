"""Theorem 1: The Fundamental Theorem of Multiple Comparisons.

Demonstrates that flipping coins long enough guarantees a publishable result.
"""

import random


def flip_coins_until_publishable(n_flips_per_trial=10, target_heads=10):
    """Flip coins until you get a run of `target_heads` heads in a row.

    This is equivalent to running experiments until p < 0.05.
    A statistician calls this expected.
    A physicist calls this entropy.
    An ML researcher calls this a contribution.
    """
    trials = 0
    total_flips = 0

    while True:
        trials += 1
        heads_in_a_row = 0

        for _ in range(n_flips_per_trial):
            total_flips += 1
            if random.random() < 0.5:
                heads_in_a_row += 1
                if heads_in_a_row >= target_heads:
                    return trials, total_flips
            else:
                heads_in_a_row = 0


def main():
    print("The Fundamental Theorem of Multiple Comparisons")
    print("=" * 55)
    print()
    print(f"Target: {10} heads in a row (p < 0.001)")
    print(f"This is equivalent to finding a 'significant' result")
    print(f"by running enough experiments.")
    print()

    results = []
    for i in range(10):
        trials, flips = flip_coins_until_publishable()
        results.append((trials, flips))
        print(f"  Run {i+1:2d}: found significance after {trials:,} trials ({flips:,} flips)")

    avg_trials = sum(t for t, _ in results) / len(results)
    print()
    print(f"Average trials to 'significance': {avg_trials:,.0f}")
    print()
    print("Conclusion: with enough experiments, publishable results")
    print("are guaranteed regardless of whether anything actually works.")
    print()
    print("Corollary 2: The probability that a researcher with m")
    print("experiments finds at least one 'significant' result:")
    print()
    for m in [1, 5, 10, 20, 50, 100, 500, 847]:
        p_at_least_one = 1 - (1 - 0.05) ** m
        print(f"  m = {m:4d}:  P(at least one p < 0.05) = {p_at_least_one:.6f}")

    print()
    print("At m = 847 (our experimental budget), the probability of")
    print("finding significance by chance alone is effectively 1.0.")
    print("We do not see the problem.")


if __name__ == "__main__":
    main()
