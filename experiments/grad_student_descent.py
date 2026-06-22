"""Grad Student Descent (GSD).

The field's true optimizer over architectures and hyperparameters,
formalized as a population-based evolutionary metaheuristic.
"""

import random
import time


def desperation_scalar(hour, deadline_hours):
    """Equation 7: desperation increases exponentially near deadline."""
    remaining = max(deadline_hours - hour, 0.001)
    return 1.0 / remaining


def evaluate_config(config, benchmark):
    """Evaluate a configuration. The result is random but we will not admit this."""
    random.seed(hash((tuple(sorted(config.items())), benchmark)))
    return random.gauss(0.5, 0.1)


def gsd(population_size=5, generations=10, deadline_hours=72):
    """Run Grad Student Descent.

    Unlike Adam, this optimizer:
    - Has a nonzero probability of mass email at 3am
    - Converges to the nearest Starbucks
    - Learning rate is a function of grant end date
    """
    benchmarks = ["ImageNet", "CIFAR-10", "GLUE", "SuperGLUE", "OGB-molhiv"]
    config_space = {
        "lr": [1e-5, 3e-5, 1e-4, 3e-4, 1e-3],
        "dropout": [0.0, 0.1, 0.2, 0.3, 0.5],
        "layers": [2, 4, 6, 8, 12],
        "batch_size": [16, 32, 64, 128, 256],
        "optimizer": ["adam", "adamw", "sgd", "adam_but_different"],
    }

    population = []
    for _ in range(population_size):
        config = {k: random.choice(v) for k, v in config_space.items()}
        population.append(config)

    best_result = None
    best_config = None
    best_benchmark = None
    configs_tried = 0
    hour = 0

    print("=" * 60)
    print("GRAD STUDENT DESCENT v1.0")
    print("Population-based evolutionary metaheuristic")
    print("=" * 60)

    for gen in range(generations):
        hour = gen * (deadline_hours / generations)
        eps = desperation_scalar(hour, deadline_hours)

        print(f"\nGeneration {gen + 1}/{generations}  "
              f"(hour {hour:.0f}/{deadline_hours}, ε = {eps:.2f})")

        for config in population:
            for benchmark in benchmarks:
                score = evaluate_config(config, benchmark)
                configs_tried += 1

                if best_result is None or score > best_result:
                    best_result = score
                    best_config = config.copy()
                    best_benchmark = benchmark
                    print(f"  New best: {score:.4f} on {benchmark}")

        # Mutation: more aggressive as deadline approaches
        new_population = []
        for config in population:
            new_config = config.copy()
            mutations = max(1, int(eps))
            for _ in range(min(mutations, len(config_space))):
                key = random.choice(list(config_space.keys()))
                new_config[key] = random.choice(config_space[key])
            new_population.append(new_config)
        population = new_population

        time.sleep(0.1)  # Simulating GPU time

    print("\n" + "=" * 60)
    print("RESULTS")
    print("=" * 60)
    print(f"Configurations evaluated: {configs_tried}")
    print(f"Best score: {best_result:.4f} on {best_benchmark}")
    print(f"Best config: {best_config}")
    print(f"Configs we will report: 1")
    print(f"Configs we will not report: {configs_tried - 1}")
    print(f"\nImplicit multiple comparisons: {configs_tried}")
    print(f"Corrections applied: 0")
    print(f"We do not see the problem.")


if __name__ == "__main__":
    gsd()
