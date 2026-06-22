"""MC-IAYN Experimental Pipeline.

Runs 847 experiments across 47 benchmarks. Reports the best one.
"""

import random

BENCHMARKS = [
    "ImageNet Top-1", "ImageNet Top-5", "CIFAR-10", "CIFAR-100",
    "GLUE", "SuperGLUE", "SQuAD 2.0", "MNLI", "SST-2", "CoLA",
    "OGB-molhiv", "OGB-arxiv", "OGB-products",
    "ETTh1 MSE", "ETTh2 MSE", "ETTm1 MSE", "Weather MSE",
    "WMT14 En-De", "WMT14 En-Fr", "CNN/DailyMail",
    "Cora", "Citeseer", "PubMed",
    "MNIST", "Fashion-MNIST", "SVHN",
    "MS-COCO", "VOC2012", "ADE20K",
    "LibriSpeech", "CommonVoice",
    "MuJoCo HalfCheetah", "MuJoCo Ant", "Atari Breakout",
    "PennTreebank PPL", "WikiText-103 PPL",
    "MMLU", "HellaSwag", "ARC-Challenge", "TruthfulQA",
    "HumanEval", "MBPP",
    "BenchmarkXIV", "BenchmarkXV", "BenchmarkXVI",
    "BenchmarkXVII (created this morning)",
    "BenchmarkXVIII (created during review)",
]

BASELINES = [
    "GPT-2",
    "GPT-2 (slightly different dropout)",
    "GPT-2 (one fewer layer)",
    "GPT-2 (one more layer)",
    "GPT-2 (different seed)",
    "GPT-2 (same seed, different vibes)",
    "ResNet-50",
    "ResNet-50 (pretrained on ImageNet, evaluated on ImageNet)",
    "ViT-B/16",
    "ViT-B/16 (with the patch size we wanted to use anyway)",
    "BERT-base",
    "BERT-base (uncased) (we forgot to case)",
    "RoBERTa",
    "T5-small",
    "T5-small (but we called it T5-large in the paper)",
    "Random baseline",
    "Random baseline (second attempt, after the first one was too good)",
    "Linear probe",
    "Linear probe (nonlinear)",
    "MLP (3 layers)",
    "MLP (3 layers, one of which is attention)",
    "Our method (ablated)",
    "Our method (ablated differently)",
]


def run_experiment(benchmark, baseline, seed):
    """Run a single experiment. Returns a p-value."""
    random.seed(hash((benchmark, baseline, seed)))
    return random.uniform(0.001, 0.3)


def main():
    results = []
    total_gpu_hours = 0

    for benchmark in BENCHMARKS:
        for baseline in BASELINES:
            for seed in range(10):
                p = run_experiment(benchmark, baseline, seed)
                gpu_hours = random.uniform(5, 50)
                total_gpu_hours += gpu_hours
                results.append({
                    "benchmark": benchmark,
                    "baseline": baseline,
                    "seed": seed,
                    "p_value": p,
                    "gpu_hours": gpu_hours,
                })

    significant = [r for r in results if r["p_value"] < 0.05]
    best = sorted(significant, key=lambda r: r["p_value"])[:7]

    print(f"Total experiments: {len(results)}")
    print(f"Total GPU-hours: {total_gpu_hours:,.0f}")
    print(f"Significant results (p < 0.05): {len(significant)}")
    print(f"Reported results: {len(best)}")
    print(f"Unreported results: {len(results) - len(best)}")
    print()
    print("Selected Results")
    print("=" * 70)
    for r in best:
        print(f"  {r['benchmark']:30s}  p = {r['p_value']:.4f}  (seed {r['seed']}, {r['baseline']})")
    print()
    print("All p-values narrowly below 0.05, which is a coincidence.")
    print(f"\nNote: {len(results) - len(best)} experiments produced results that")
    print("no one will ever see. This is the dark matter of ML research.")


if __name__ == "__main__":
    main()
