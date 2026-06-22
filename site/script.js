/* ============================================================
   MC-IAYN Interactive Tools
   // The author has not read this source code.
   // The Authorship Gap Theorem (Theorem 20) applies to this website.
   ============================================================ */

/* ---- 1. FWER Calculator ---- */
const fwerInputs = ['architectures', 'hyperparams', 'seeds', 'baselines', 'benchmarks'];

fwerInputs.forEach(id => {
  const el = document.getElementById(id);
  const val = document.getElementById(id + '-val');
  el.addEventListener('input', () => {
    val.textContent = el.value;
    updateFWER();
  });
});

function updateFWER() {
  const arch = +document.getElementById('architectures').value;
  const hyp = +document.getElementById('hyperparams').value;
  const seeds = +document.getElementById('seeds').value;
  const base = +document.getElementById('baselines').value;
  const bench = +document.getElementById('benchmarks').value;

  const m = arch * hyp * seeds * base * bench;
  const fwer = 1 - Math.pow(1 - 0.05, m);
  const corrected = 0.05 / m;

  document.getElementById('total-comparisons').textContent = m.toLocaleString();
  document.getElementById('actual-fwer').textContent = fwer > 0.9999 ? '≈ 1.000' : fwer.toFixed(4);
  document.getElementById('corrected-alpha').textContent = corrected < 0.0001
    ? corrected.toExponential(1)
    : corrected.toFixed(6);

  drawFWERChart(m);
}

function drawFWERChart(currentM) {
  const canvas = document.getElementById('fwer-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const pad = { top: 20, right: 20, bottom: 40, left: 60 };

  ctx.clearRect(0, 0, W, H);

  const maxM = Math.max(200, currentM * 1.5);

  function x(m) { return pad.left + (m / maxM) * (W - pad.left - pad.right); }
  function y(fwer) { return pad.top + (1 - fwer) * (H - pad.top - pad.bottom); }

  // Danger zone
  ctx.fillStyle = 'rgba(255, 74, 74, 0.08)';
  ctx.fillRect(x(0), y(1), x(maxM) - x(0), y(0.5) - y(1));

  // Axes
  ctx.strokeStyle = '#2a2a3a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top);
  ctx.lineTo(pad.left, H - pad.bottom);
  ctx.lineTo(W - pad.right, H - pad.bottom);
  ctx.stroke();

  // Y-axis labels
  ctx.fillStyle = '#8a8a9a';
  ctx.font = '11px monospace';
  ctx.textAlign = 'right';
  for (let v = 0; v <= 1; v += 0.25) {
    ctx.fillText(v.toFixed(2), pad.left - 8, y(v) + 4);
    ctx.strokeStyle = '#1a1a2a';
    ctx.beginPath();
    ctx.moveTo(pad.left, y(v));
    ctx.lineTo(W - pad.right, y(v));
    ctx.stroke();
  }

  // X-axis labels
  ctx.textAlign = 'center';
  const step = Math.max(1, Math.round(maxM / 5));
  for (let m = 0; m <= maxM; m += step) {
    ctx.fillText(m, x(m), H - pad.bottom + 18);
  }

  // FWER curve
  ctx.strokeStyle = '#4a9eff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let m = 0; m <= maxM; m++) {
    const fwer = 1 - Math.pow(1 - 0.05, m);
    const px = x(m), py = y(fwer);
    m === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Current position marker
  const curFwer = 1 - Math.pow(1 - 0.05, currentM);
  ctx.fillStyle = '#ff4a4a';
  ctx.beginPath();
  ctx.arc(x(currentM), y(curFwer), 6, 0, Math.PI * 2);
  ctx.fill();

  // Label
  ctx.fillStyle = '#ff4a4a';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`m=${currentM}, FWER=${curFwer.toFixed(3)}`, x(currentM) + 10, y(curFwer) - 5);

  // Axis titles
  ctx.fillStyle = '#8a8a9a';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Number of comparisons (m)', W / 2, H - 5);
  ctx.save();
  ctx.translate(14, H / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('P(at least one false positive)', 0, 0);
  ctx.restore();
}

updateFWER();

/* ---- Tab switching ---- */
function switchTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  document.getElementById('tab-' + tab).classList.add('active');
  document.querySelector(`.tab-btn[onclick="switchTab('${tab}')"]`).classList.add('active');
}

/* ---- 2. Coupling Theorem (hidden) ---- */
const couplingSlider = document.getElementById('coupling-slider');
if (couplingSlider) {
  couplingSlider.addEventListener('input', updateCoupling);
  updateCoupling();
}

function updateCoupling() {
  if (!couplingSlider) return;
  const m = +couplingSlider.value;
  const fwer = 1 - Math.pow(1 - 0.05, m);
  const searchQuality = 1 - Math.pow(0.95, m);

  document.getElementById('coupling-m-display').textContent = `m = ${m}`;
  document.getElementById('science-fill').style.width = (searchQuality * 100) + '%';
  document.getElementById('stats-fill').style.width = (fwer * 100) + '%';
  document.getElementById('science-stat').textContent = `Search quality: ${(searchQuality * 100).toFixed(1)}%`;
  document.getElementById('stats-stat').textContent = `FWER: ${(fwer * 100).toFixed(1)}%`;
}

/* ---- 3. P-Value Slot Machine ---- */
let slotState = { runs: 0, hits: 0, best: 1 };

function pullLever() {
  const p = Math.random();
  slotState.runs++;

  const isHit = p < 0.05;
  if (isHit) slotState.hits++;
  if (p < slotState.best) slotState.best = p;

  const display = document.getElementById('slot-pvalue');
  display.textContent = `p = ${p.toFixed(4)}`;
  display.className = 'slot-pvalue ' + (isHit ? 'significant' : 'not-significant');

  const status = document.getElementById('slot-status');
  status.textContent = isHit ? '⚠ SIGNIFICANT! PUBLISH IMMEDIATELY!' : 'Not significant. Try again.';
  status.className = 'slot-status' + (isHit ? ' hit' : '');

  document.getElementById('experiments-run').textContent = slotState.runs;
  document.getElementById('significant-count').textContent = slotState.hits;
  document.getElementById('best-pvalue').textContent = slotState.best.toFixed(4);

  // History dots
  const dot = document.createElement('div');
  dot.className = 'slot-dot' + (isHit ? ' hit' : '');
  document.getElementById('slot-history').appendChild(dot);

  // Share text
  if (slotState.hits > 0) {
    const shareDiv = document.getElementById('slot-share');
    shareDiv.style.display = 'block';
    document.getElementById('share-text').textContent =
      `It took ${slotState.runs} experiments on pure noise to achieve ${slotState.hits} "significant" result(s). Best p-value: ${slotState.best.toFixed(4)}. I am now publishable.`;
  }
}

function autoPlay() {
  let i = 0;
  const interval = setInterval(() => {
    pullLever();
    i++;
    if (i >= 100) clearInterval(interval);
  }, 30);
}

/* ---- 4. Garden of Forking Paths (hidden) ---- */
const gardenSteps = [
  { q: 'Choose an optimizer:', opts: ['Adam', 'AdamW', 'SGD+Momentum', 'LAMB'], n: 4 },
  { q: 'Choose a learning rate schedule:', opts: ['Cosine', 'Linear', 'Warmup+Cosine', 'Step decay', 'Constant'], n: 5 },
  { q: 'Choose a batch size:', opts: ['Powers of 2 from 32 to 4096'], n: 4 },
  { q: 'Data augmentation strategy:', opts: ['None', 'Basic', 'RandAugment', 'AutoAugment', 'Mixup'], n: 5 },
  { q: 'Evaluation metric:', opts: ['Accuracy', 'F1', 'BLEU', 'ROUGE...'], n: 4 },
  { q: 'How many random seeds?', opts: ['1', '3', '5', '10'], n: 3 },
  { q: 'Baselines to compare:', opts: ['3-5 is standard', '5-10 for a thorough paper'], n: 5 },
  { q: 'Benchmarks reported:', opts: ['1-3 (focused)', '4-7 (comprehensive)', '8+ (desperate)'], n: 4 },
];

let gardenCount = 1;
let gardenStepIdx = 0;

function gardenChoose(step, choice, n) {
  const stepEl = document.querySelector(`.garden-step[data-step="${step}"]`);
  const btns = stepEl.querySelectorAll('.garden-btn');
  btns.forEach(b => {
    b.classList.remove('chosen');
    b.disabled = true;
    b.style.opacity = '0.4';
  });
  const chosen = Array.from(btns).find(b => b.textContent === choice);
  if (chosen) {
    chosen.classList.add('chosen');
    chosen.style.opacity = '1';
  }

  gardenCount *= n;
  document.getElementById('garden-count').textContent = gardenCount.toLocaleString();

  if (gardenCount > 1000) {
    document.getElementById('garden-count').style.color = '#ff4a4a';
  }

  gardenStepIdx++;
  if (gardenStepIdx < gardenSteps.length) {
    const next = gardenSteps[gardenStepIdx];
    const newStep = document.createElement('div');
    newStep.className = 'garden-step';
    newStep.dataset.step = gardenStepIdx + 1;
    newStep.innerHTML = `
      <h4>You chose ${choice}.</h4>
      <p>${next.q}</p>
      <div class="garden-options">
        ${next.opts.map(o => `<button class="garden-btn" onclick="gardenChoose(${gardenStepIdx + 1}, '${o.replace(/'/g, "\\'")}', ${next.n})">${o}</button>`).join('')}
      </div>
    `;
    document.getElementById('garden-choices').appendChild(newStep);
    newStep.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } else {
    const final = document.createElement('div');
    final.className = 'garden-step';
    final.innerHTML = `
      <h4>You chose ${choice}.</h4>
      <p style="color: var(--danger); font-weight: 700;">
        ${gardenCount.toLocaleString()} possible papers from one idea.<br>
        You reported 1 of them.<br>
        You did not correct for the other ${(gardenCount - 1).toLocaleString()}.
      </p>
    `;
    document.getElementById('garden-choices').appendChild(final);
  }
}

/* ---- 5. SOTA Game ---- */
let sotaState = { runs: 0, best: -Infinity, baseline: 92.0, sota: 93.2 };

function gaussianRandom(mean, std) {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return mean + std * Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function runSOTAExperiment() {
  const result = gaussianRandom(sotaState.baseline, 0.8);
  sotaState.runs++;
  if (result > sotaState.best) sotaState.best = result;

  document.getElementById('sota-best').textContent = sotaState.best.toFixed(1) + '%';
  document.getElementById('sota-runs').textContent = sotaState.runs;

  const marker = document.getElementById('sota-yours-marker');
  marker.style.display = 'block';
  const pct = ((sotaState.best - 92.0) / 2.0) * 60;
  marker.style.left = Math.min(95, Math.max(0, pct)) + '%';
  marker.textContent = sotaState.best.toFixed(1) + '%';

  if (sotaState.best >= sotaState.sota) {
    const victory = document.getElementById('sota-victory');
    victory.style.display = 'block';
    document.getElementById('sota-victory-text').textContent =
      `Your model achieved ${sotaState.best.toFixed(2)}% after ${sotaState.runs} experiments. ` +
      `It has no actual advantage over the baseline (both sample from N(92.0, 0.8)). ` +
      `This is the Winner's Curse in action. Congratulations on your NeurIPS paper.`;
  }
}

function runSOTA50() {
  for (let i = 0; i < 50; i++) runSOTAExperiment();
}

function resetSOTA() {
  sotaState = { runs: 0, best: -Infinity, baseline: 92.0, sota: 93.2 };
  document.getElementById('sota-best').textContent = '—';
  document.getElementById('sota-runs').textContent = '0';
  document.getElementById('sota-yours-marker').style.display = 'none';
  document.getElementById('sota-victory').style.display = 'none';
}

/* ---- 6. Significance Decision Tree ---- */
const treeData = {
  'significant': {
    q: 'Was it one-tailed or two-tailed?',
    opts: [
      { label: 'One-tailed', next: 'one-tail-sig' },
      { label: 'Two-tailed', next: 'two-tail-sig' },
    ]
  },
  'not-significant': {
    q: 'Hmm. Have you tried a one-tailed test?',
    opts: [
      { label: 'Yes, switch to one-tailed', next: 'one-tail-rescue' },
      { label: 'No, accept the null', next: 'accept-null' },
    ]
  },
  'one-tail-sig': {
    q: 'Is the effect in the expected direction?',
    opts: [
      { label: 'Yes', next: 'report-expected' },
      { label: 'No, opposite direction', next: 'report-unexpected' },
    ]
  },
  'two-tail-sig': { result: 'Report: "We find a significant effect (p < 0.05)." Do not mention you also ran a one-tailed test.' },
  'one-tail-rescue': {
    q: 'Did it become significant?',
    opts: [
      { label: 'Yes!', next: 'report-rescued' },
      { label: 'Still no...', next: 'different-metric' },
    ]
  },
  'accept-null': {
    q: 'Are you sure? Have you tried a different evaluation metric?',
    opts: [
      { label: 'Fine, try another metric', next: 'different-metric' },
      { label: 'I accept the null result', next: 'brave-null' },
    ]
  },
  'report-expected': { result: 'Report: "As hypothesized, we find a significant positive effect." You are a scientist.' },
  'report-unexpected': { result: 'Report: "Surprisingly, we find a significant effect in the opposite direction — a novel finding that warrants further investigation." Reframe as exploratory.' },
  'report-rescued': { result: 'Report: "Using a directional hypothesis motivated by prior theory, we find p < 0.05." Do not mention the two-tailed test.' },
  'different-metric': {
    q: 'After trying 4 more metrics, one gave p = 0.043.',
    opts: [
      { label: 'Report that one', next: 'report-metric' },
      { label: 'This feels wrong', next: 'feels-wrong' },
    ]
  },
  'report-metric': { result: 'Report: "We evaluate using [metric that worked] and find significant results." The other 4 metrics are in the appendix that doesn\'t exist.' },
  'feels-wrong': { result: 'You published it anyway. Your advisor needed the publication for the grant renewal. The metric is in the abstract.' },
  'brave-null': { result: 'You filed the result in your drawer. No paper. No citation. No line on your CV. You are the only honest outcome in the quadrant. You will not be rewarded for this.' },
};

let treePath = [];

function treeChoice(key) {
  const node = treeData[key];
  treePath.push(key);

  if (node.result) {
    document.getElementById('tree-result').style.display = 'block';
    const isHonest = key === 'brave-null';
    document.getElementById('tree-result').innerHTML = `
      <h3>${isHonest ? 'The Honest Path' : 'Result: PUBLISH'}</h3>
      <p>${node.result}</p>
      <p style="margin-top:12px;font-size:0.8rem;color:var(--text-dim)">
        ${isHonest
          ? 'You found the only path that doesn\'t lead to publication. It is also the only path no one takes.'
          : 'All paths lead to publication. There is no "do not report" leaf.'}
      </p>
      <button class="btn btn-secondary" onclick="resetTree()" style="margin-top:16px">Try Again</button>
    `;
    document.getElementById('tree-result').style.borderColor = isHonest ? 'var(--success)' : 'var(--danger)';
    return;
  }

  const pathEl = document.getElementById('tree-path');
  const newNode = document.createElement('div');
  newNode.className = 'tree-node';
  newNode.innerHTML = `
    <p class="tree-question">${node.q}</p>
    <div class="tree-options">
      ${node.opts.map(o => `<button class="tree-btn" onclick="treeChoice('${o.next}')">${o.label}</button>`).join('')}
    </div>
  `;
  pathEl.appendChild(newNode);
  newNode.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetTree() {
  treePath = [];
  document.getElementById('tree-path').innerHTML = '';
  document.getElementById('tree-result').style.display = 'none';
}

/* ---- 7. Quiz ---- */
const quizQuestions = [
  {
    q: 'Your model achieves 93.1% accuracy on CIFAR-10. The current SOTA is 93.2%. What do you do?',
    opts: [
      { text: 'Report honestly: "We achieve near-SOTA performance"', score: 0 },
      { text: 'Run 10 more seeds and report the best one', score: 2 },
      { text: 'Try a different evaluation protocol until you beat 93.2%', score: 3 },
      { text: 'Change the baseline to make your gap look bigger', score: 3 },
    ]
  },
  {
    q: 'You ran 50 hyperparameter configurations. Your best result is significant at p = 0.03. Your paper says:',
    opts: [
      { text: '"After correcting for 50 comparisons, our result is not significant"', score: 0 },
      { text: '"We find a significant result (p = 0.03)"', score: 3 },
      { text: '"Following standard practice, we report our best configuration"', score: 2 },
      { text: 'Report p = 0.03 with a footnote about the 50 configs', score: 1 },
    ]
  },
  {
    q: 'Your ablation study shows that removing a key component has no effect. You:',
    opts: [
      { text: 'Report it honestly — the component may not be necessary', score: 0 },
      { text: 'Redesign the ablation to measure a different metric', score: 2 },
      { text: 'Remove that row from the ablation table', score: 3 },
      { text: 'Add noise to the baseline to make the component look important', score: 3 },
    ]
  },
  {
    q: 'Your method works great on 2 benchmarks but fails on 3 others. You:',
    opts: [
      { text: 'Report all 5 benchmarks', score: 0 },
      { text: 'Report the 2 that work, mention the others in the appendix', score: 1 },
      { text: 'Report the 2 that work. The others aren\'t "standard benchmarks"', score: 3 },
      { text: 'Create a new composite benchmark where you win', score: 3 },
    ]
  },
  {
    q: 'A reviewer asks for additional experiments. The results don\'t support your claims. You:',
    opts: [
      { text: 'Report the negative results and weaken your claims', score: 0 },
      { text: 'Run 20 variants of the experiment and report the one that works', score: 3 },
      { text: 'Argue the reviewer\'s suggested experiment is unfair', score: 2 },
      { text: 'Submit to a different venue before the camera-ready deadline', score: 2 },
    ]
  }
];

let quizIdx = 0;
let quizScore = 0;

function startQuiz() {
  quizIdx = 0;
  quizScore = 0;
  showQuizQuestion();
}

function showQuizQuestion() {
  if (quizIdx >= quizQuestions.length) {
    showQuizResult();
    return;
  }

  const q = quizQuestions[quizIdx];
  document.getElementById('quiz-progress').textContent = `Question ${quizIdx + 1} of ${quizQuestions.length}`;
  document.getElementById('quiz-text').textContent = q.q;

  const optsEl = document.getElementById('quiz-options');
  optsEl.innerHTML = q.opts.map((o, i) =>
    `<button class="quiz-opt" onclick="quizAnswer(${i})">${o.text}</button>`
  ).join('');
}

function quizAnswer(idx) {
  quizScore += quizQuestions[quizIdx].opts[idx].score;
  quizIdx++;
  showQuizQuestion();
}

function showQuizResult() {
  document.getElementById('quiz-container').style.display = 'none';
  const result = document.getElementById('quiz-result');
  result.style.display = 'block';

  let title, desc;
  if (quizScore <= 2) {
    title = 'File Drawer (Honest Researcher)';
    desc = 'You reported negative results, corrected for multiplicity, and included all benchmarks. You will not be published. You are the only honest quadrant. You will not be rewarded for this.';
    result.style.borderColor = 'var(--success)';
  } else if (quizScore <= 6) {
    title = '"More Seeds!" (Hopeful Optimizer)';
    desc = 'You engaged in mild p-hacking and selective reporting, mostly out of institutional pressure. This is the median ML researcher. You will be published at a workshop.';
    result.style.borderColor = 'var(--warning)';
  } else if (quizScore <= 11) {
    title = 'Good Day (MC-IAYN Practitioner)';
    desc = 'You selectively reported results, chose favorable metrics, and didn\'t correct for multiple comparisons. Congratulations — you have mastered the MC-IAYN framework. NeurIPS awaits.';
    result.style.borderColor = 'var(--danger)';
  } else {
    title = 'Publish! (MC-IAYN Expert)';
    desc = 'You created new benchmarks, suppressed negative results, ran hundreds of configs and reported the best one without correction. You are an elite practitioner. Your h-index is enviable.';
    result.style.borderColor = 'var(--danger)';
  }

  result.innerHTML = `
    <h3 style="margin-bottom:8px">${title}</h3>
    <p style="margin-bottom:8px">Score: ${quizScore}/15</p>
    <p style="color:var(--text-dim);font-size:0.9rem">${desc}</p>
    <button class="btn btn-secondary" onclick="resetQuiz()" style="margin-top:16px">Retake Quiz</button>
  `;
}

function resetQuiz() {
  document.getElementById('quiz-container').style.display = 'block';
  document.getElementById('quiz-result').style.display = 'none';
  startQuiz();
}

startQuiz();

/* ---- 8. Test Set Half-Life ---- */
function updateHalfLife() {
  const select = document.getElementById('benchmark-select');
  const opt = select.selectedOptions[0];
  if (!opt.value) return;

  const n = +opt.dataset.n;
  const models = +opt.dataset.models;
  const sqrtN = Math.sqrt(n);
  const ratio = models / sqrtN;

  document.getElementById('hl-n').textContent = n.toLocaleString();
  document.getElementById('hl-models').textContent = models.toLocaleString();
  document.getElementById('hl-sqrtn').textContent = Math.floor(sqrtN).toLocaleString();

  const statusCard = document.getElementById('hl-status-card');
  const statusEl = document.getElementById('hl-status');

  if (ratio > 1) {
    statusEl.textContent = 'EXHAUSTED';
    statusCard.className = 'halflife-card exhausted';
  } else if (ratio > 0.5) {
    statusEl.textContent = 'DEGRADED';
    statusCard.className = 'halflife-card exhausted';
  } else {
    statusEl.textContent = 'USABLE';
    statusCard.className = 'halflife-card ok';
  }

  const pct = Math.min(100, (models / sqrtN) * 100);
  document.getElementById('hl-bar-fill').style.width = pct + '%';
  document.getElementById('hl-bar-marker').style.left = Math.min(97, pct) + '%';

  const remaining = Math.max(0, sqrtN - models);
  document.getElementById('hl-caption').textContent = ratio > 1
    ? `This benchmark has been queried ${(ratio).toFixed(1)}× beyond its adaptive limit. Further evaluation is performing inference on a corpse.`
    : `~${Math.floor(remaining)} adaptive queries remain before the test set is statistically meaningless.`;

  document.getElementById('halflife-results').style.display = 'grid';
}

/* ---- 9. Bonferroni Currency Converter (hidden) ---- */
function convertBonferroni() {
  const el = document.getElementById('exchange-amount');
  if (!el) return;
  const amount = +el.value;
  const rate = +document.getElementById('exchange-from').value;
  const totalB = amount * rate;

  document.getElementById('ex-b').textContent = totalB.toLocaleString();
  document.getElementById('ex-gpu').textContent = (totalB / 50).toLocaleString(undefined, { maximumFractionDigits: 1 });
  document.getElementById('ex-sweep').textContent = (totalB / 500).toLocaleString(undefined, { maximumFractionDigits: 1 });
  document.getElementById('ex-paper').textContent = (totalB / 5000).toLocaleString(undefined, { maximumFractionDigits: 2 });
  document.getElementById('ex-phd').textContent = (totalB / 1000000).toLocaleString(undefined, { maximumFractionDigits: 4 });
}

if (document.getElementById('exchange-amount')) convertBonferroni();

/* ---- 10. Grad Student Descent ---- */
let gsdState = {
  gen: 0,
  students: [],
  eliminated: [],
  bubbles: [],
};

const gsdBubbles = [
  '"Have you tried lr=3e-4?"',
  '"Karpathy did it"',
  '"Works on my machine"',
  '"I think the GPU crashed"',
  '"Did you try more data?"',
  '"Have you read the Chinchilla paper?"',
  '"Just use Adam"',
  '"My advisor says add attention"',
  '"Going to industry"',
  '"It worked at 3 AM"',
];

function lossLandscape(x) {
  return 3.5 - 2.0 * Math.sin(x * 0.8) * Math.exp(-x * 0.05) + 0.5 * Math.sin(x * 2.5) + 0.3 * Math.cos(x * 1.3);
}

function gsdReset() {
  gsdState.gen = 0;
  gsdState.students = [];
  gsdState.eliminated = [];
  gsdState.bubbles = [];

  for (let i = 0; i < 20; i++) {
    const xPos = Math.random() * 9 + 0.5;
    gsdState.students.push({
      x: xPos,
      loss: lossLandscape(xPos) + (Math.random() - 0.5) * 0.3,
      id: i,
    });
  }

  document.getElementById('gsd-gen').textContent = 'Generation: 0';
  document.getElementById('gsd-log').innerHTML = '';
  drawGSD();
}

function gsdStep() {
  if (gsdState.students.length === 0) { gsdReset(); return; }

  gsdState.gen++;

  gsdState.students.sort((a, b) => a.loss - b.loss);
  const survivors = gsdState.students.slice(0, Math.ceil(gsdState.students.length * 0.5));
  const eliminated = gsdState.students.slice(Math.ceil(gsdState.students.length * 0.5));

  gsdState.eliminated = eliminated;

  const logEl = document.getElementById('gsd-log');
  const msgs = [];
  eliminated.forEach(s => {
    const fate = Math.random() > 0.5 ? 'eliminated' : 'went to industry';
    msgs.push(`Gen ${gsdState.gen}: Student ${s.id} ${fate} (loss: ${s.loss.toFixed(2)})`);
  });

  const newStudents = [];
  survivors.forEach(s => {
    newStudents.push(s);
    const child = {
      x: s.x + (Math.random() - 0.5) * 1.5,
      loss: 0,
      id: Math.floor(Math.random() * 100),
    };
    child.x = Math.max(0.5, Math.min(9.5, child.x));
    child.loss = lossLandscape(child.x) + (Math.random() - 0.5) * 0.3;
    newStudents.push(child);
  });

  gsdState.students = newStudents;

  if (Math.random() > 0.4) {
    const bubble = gsdBubbles[Math.floor(Math.random() * gsdBubbles.length)];
    const randStudent = gsdState.students[Math.floor(Math.random() * gsdState.students.length)];
    gsdState.bubbles = [{ text: bubble, x: randStudent.x, y: randStudent.loss }];
    msgs.push(`  💬 ${bubble}`);
  } else {
    gsdState.bubbles = [];
  }

  logEl.innerHTML = msgs.join('<br>') + '<br>' + logEl.innerHTML;
  document.getElementById('gsd-gen').textContent = `Generation: ${gsdState.gen}`;

  drawGSD();
}

function drawGSD() {
  const canvas = document.getElementById('gsd-canvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const pad = { top: 30, right: 20, bottom: 40, left: 50 };

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#16161f';
  ctx.fillRect(0, 0, W, H);

  const yMax = 6;
  function xp(v) { return pad.left + (v / 10) * (W - pad.left - pad.right); }
  function yp(v) { return pad.top + (v / yMax) * (H - pad.top - pad.bottom); }

  // Axes
  ctx.strokeStyle = '#2a2a3a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top);
  ctx.lineTo(pad.left, H - pad.bottom);
  ctx.lineTo(W - pad.right, H - pad.bottom);
  ctx.stroke();

  ctx.fillStyle = '#8a8a9a';
  ctx.font = '11px sans-serif';
  ctx.fillText('Loss F(x)', pad.left + 4, pad.top - 8);
  ctx.fillText('Configuration space', W / 2, H - 8);

  // Loss landscape
  ctx.strokeStyle = '#4a9eff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let px = 0; px <= 10; px += 0.05) {
    const ly = lossLandscape(px);
    px === 0 ? ctx.moveTo(xp(px), yp(ly)) : ctx.lineTo(xp(px), yp(ly));
  }
  ctx.stroke();

  // Eliminated (red X)
  gsdState.eliminated.forEach(s => {
    ctx.strokeStyle = '#ff4a4a';
    ctx.lineWidth = 2;
    const sx = xp(s.x), sy = yp(s.loss);
    ctx.beginPath(); ctx.moveTo(sx - 6, sy - 6); ctx.lineTo(sx + 6, sy + 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx - 6, sy + 6); ctx.lineTo(sx + 6, sy - 6); ctx.stroke();
  });

  // Survivors (green circles)
  gsdState.students.forEach(s => {
    ctx.fillStyle = '#4aff88';
    ctx.strokeStyle = '#4aff88';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(xp(s.x), yp(s.loss), 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Bubbles
  gsdState.bubbles.forEach(b => {
    const bx = xp(b.x), by = yp(b.y) - 25;
    ctx.fillStyle = 'white';
    ctx.font = '11px monospace';
    const tw = ctx.measureText(b.text).width;
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(bx - tw / 2 - 6, by - 12, tw + 12, 20);
    ctx.strokeStyle = '#aaa';
    ctx.strokeRect(bx - tw / 2 - 6, by - 12, tw + 12, 20);
    ctx.fillStyle = 'white';
    ctx.fillText(b.text, bx - tw / 2, by + 2);
  });

  // Gen label
  ctx.fillStyle = '#8a8a9a';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(`Gen ${gsdState.gen} | ${gsdState.students.length} students alive`, pad.left + 10, pad.top + 16);
}

if (document.getElementById('gsd-canvas')) gsdReset();

/* ---- Prior Work Flowchart ---- */
const priorTree = {
  'cite': {
    q: 'How do you frame it?',
    opts: [
      { text: 'Generous credit', key: 'generous' },
      { text: '"Loosely related"', key: 'loosely' },
      { text: 'Bury it in related work', key: 'bury' }
    ]
  },
  'ignore': {
    q: 'Did a reviewer find it?',
    opts: [
      { text: 'Yes', key: 'reviewer-found' },
      { text: 'No', key: 'reviewer-missed' }
    ]
  },
  'generous': {
    result: 'Your contribution is now "incremental." Reviewer 2 says "limited novelty." You lose.',
    cls: 'bad'
  },
  'loosely': {
    result: 'Ah, a professional. You wrote "While [Prior Work] explores a related direction, our approach differs fundamentally in scope and methodology." It does not. Accepted.',
    cls: 'meh'
  },
  'bury': {
    result: 'Citation 47 of 52, mentioned once in passing, no comparison table. The reviewer skimmed it. You\'re fine. This is the modal outcome.',
    cls: 'meh'
  },
  'reviewer-found': {
    q: 'What does the reviewer say?',
    opts: [
      { text: '"Missing critical reference"', key: 'reject-cite' },
      { text: '"Authors should discuss differences"', key: 'revise' }
    ]
  },
  'reviewer-missed': {
    result: 'Congratulations on your novel contribution. Your paper will be cited by the next person who independently reinvents it, completing the cycle.',
    cls: 'good'
  },
  'reject-cite': {
    result: 'Reject. "The authors appear unaware of [Prior Work], which undermines the claimed contributions." You were aware. You just hoped no one else was.',
    cls: 'bad'
  },
  'revise': {
    result: 'You add a paragraph explaining how your work differs. The differences are: (1) you used PyTorch instead of TensorFlow, (2) your tables have different colors. Accepted after revision.',
    cls: 'meh'
  }
};

function priorChoice(key) {
  const node = priorTree[key];
  const pathEl = document.getElementById('prior-path');

  if (node.result) {
    const resultEl = document.getElementById('prior-result');
    resultEl.style.display = 'block';
    resultEl.className = 'prior-result tree-result ' + (node.cls || '');
    resultEl.innerHTML = '<p>' + node.result + '</p><button class="btn btn-secondary" onclick="resetPrior()">Try again</button>';
    return;
  }

  const stepEl = document.createElement('div');
  stepEl.className = 'tree-node';
  stepEl.innerHTML = '<p class="tree-question">' + node.q + '</p><div class="tree-options">' +
    node.opts.map(o => '<button class="tree-btn" onclick="priorChoice(\'' + o.key + '\')">' + o.text + '</button>').join('') +
    '</div>';
  pathEl.appendChild(stepEl);
  stepEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetPrior() {
  document.getElementById('prior-path').innerHTML = '';
  document.getElementById('prior-result').style.display = 'none';
  document.getElementById('prior-result').innerHTML = '';
}

/* ---- Authorship Gap Calculator ---- */
function updateGap() {
  const k = +document.getElementById('gap-k').value;
  const cap = +document.getElementById('gap-capacity').value / 100;
  document.getElementById('gap-k-val').textContent = k;
  document.getElementById('gap-capacity-val').textContent = Math.round(cap * 100) + '%';

  const survived = Math.pow(cap, k) * 100;
  const bar = document.getElementById('gap-bar-survived');
  bar.style.width = survived + '%';
  bar.style.background = survived < 30 ? 'var(--danger)' : survived < 60 ? 'var(--warning)' : 'var(--accent)';
  document.getElementById('gap-pct').textContent = survived.toFixed(1) + '%';
  document.getElementById('gap-verdict').textContent =
    `You retain ${survived.toFixed(1)}% of your original information. The other ${(100 - survived).toFixed(1)}% was lost in translation. ` +
    (survived < 10 ? 'You are the nominal author of someone else\'s paper.' :
     survived < 30 ? 'You are the author of a paper you mostly did not write.' :
     survived < 60 ? 'Significant information loss. Consider reading your own paper.' :
     'Relatively intact. But you still didn\'t read it.');
}

if (document.getElementById('gap-k')) updateGap();

/* ---- Console Easter Egg ---- */
console.log('%c MC-IAYN ', 'background: #ff4a4a; color: white; font-size: 24px; font-weight: bold;');
console.log('%c The author has not read this source code.', 'color: #8a8a9a; font-size: 12px;');
console.log('%c The Authorship Gap Theorem (Theorem 20) applies to this website.', 'color: #8a8a9a; font-size: 12px;');
console.log('%c The mutual information between the author\'s ideas and this JavaScript is bounded above by the channel capacity of the weakest LLM in the chain.', 'color: #8a8a9a; font-size: 11px;');
