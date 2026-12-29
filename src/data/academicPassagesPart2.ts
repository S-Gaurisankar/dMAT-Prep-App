import type { AcademicPassage } from './academicSchema';

export const ACADEMIC_PASSAGES_PART_2: AcademicPassage[] = [
  {
    id: 'acad-cs-graphs',
    domain: 'Computer Science',
    title: 'Graph Traversal & Shortest-Path Trade-offs',
    estimatedMinutes: 11,
    bodyMarkdown: `Many software systems—routing engines, social networks, and dependency schedulers—model entities as vertices ($V$) connected by edges ($E$). Choosing the right traversal algorithm depends on **edge weights** and **memory constraints**.

### Algorithm Comparison
| Algorithm | Data Structure | Finds Shortest Path? | Time Complexity (Adjacency List) | Space |
| :--- | :--- | :--- | :--- | :--- |
| **BFS** | FIFO Queue | Yes, **unweighted** (fewest hops) | $O(V + E)$ | $O(V)$ |
| **DFS** | Stack / Recursion | No (explores deep first) | $O(V + E)$ | $O(V)$ |
| **Dijkstra** | Min-Heap (Priority Queue) | Yes, **non-negative weights** | $O((V + E)\\log V)$ | $O(V)$ |

On a **dense** graph where $E \\approx V^2$, storing edges in an adjacency matrix uses $O(V^2)$ space and lets simple edge lookups run in $O(1)$. On a **sparse** graph where $E \\approx V$, an adjacency list saves substantial memory.

### Important Constraint
**Dijkstra's algorithm** greedily locks in the closest unvisited vertex. If a graph contains **negative edge weights**, a longer detour discovered later could reduce the total path cost of an already-locked vertex, breaking correctness.

Analyze the undirected, positively weighted network below starting from source vertex **A**.`,
    visualSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 230" class="w-full max-w-md mx-auto">
  <rect width="380" height="230" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
  <!-- Edges -->
  <g stroke="#475569" stroke-width="2">
    <line x1="55" y1="115" x2="135" y2="55"/>  <!-- A-B: 2 -->
    <line x1="55" y1="115" x2="135" y2="175"/> <!-- A-C: 5 -->
    <line x1="135" y1="55" x2="135" y2="175"/> <!-- B-C: 1 -->
    <line x1="135" y1="55" x2="245" y2="55"/>  <!-- B-D: 7 -->
    <line x1="135" y1="175" x2="245" y2="175"/><!-- C-E: 3 -->
    <line x1="245" y1="55" x2="245" y2="175"/> <!-- D-E: 1 -->
    <line x1="245" y1="55" x2="328" y2="115"/> <!-- D-F: 2 -->
    <line x1="245" y1="175" x2="328" y2="115"/><!-- E-F: 6 -->
  </g>
  <!-- Edge weight pills -->
  <g font-size="11" font-weight="700" text-anchor="middle">
    <rect x="78" y="68" width="18" height="16" rx="4" fill="#fff" stroke="#cbd5e1"/><text x="87" y="80" fill="#0f172a">2</text>
    <rect x="78" y="144" width="18" height="16" rx="4" fill="#fff" stroke="#cbd5e1"/><text x="87" y="156" fill="#0f172a">5</text>
    <rect x="126" y="107" width="18" height="16" rx="4" fill="#fff" stroke="#cbd5e1"/><text x="135" y="119" fill="#0f172a">1</text>
    <rect x="181" y="39" width="18" height="16" rx="4" fill="#fff" stroke="#cbd5e1"/><text x="190" y="51" fill="#0f172a">7</text>
    <rect x="181" y="177" width="18" height="16" rx="4" fill="#fff" stroke="#cbd5e1"/><text x="190" y="189" fill="#0f172a">3</text>
    <rect x="236" y="107" width="18" height="16" rx="4" fill="#fff" stroke="#cbd5e1"/><text x="245" y="119" fill="#0f172a">1</text>
    <rect x="282" y="68" width="18" height="16" rx="4" fill="#fff" stroke="#cbd5e1"/><text x="291" y="80" fill="#0f172a">2</text>
    <rect x="282" y="144" width="18" height="16" rx="4" fill="#fff" stroke="#cbd5e1"/><text x="291" y="156" fill="#0f172a">6</text>
  </g>
  <!-- Nodes -->
  <g stroke-width="2.2" font-size="13" font-weight="700" text-anchor="middle">
    <circle cx="55" cy="115" r="18" fill="#0072B2" stroke="#0c4a6e"/><text x="55" y="120" fill="#fff">A</text>
    <circle cx="135" cy="55" r="18" fill="#f1f5f9" stroke="#334155"/><text x="135" y="60" fill="#0f172a">B</text>
    <circle cx="135" cy="175" r="18" fill="#f1f5f9" stroke="#334155"/><text x="135" y="180" fill="#0f172a">C</text>
    <circle cx="245" cy="55" r="18" fill="#f1f5f9" stroke="#334155"/><text x="245" y="60" fill="#0f172a">D</text>
    <circle cx="245" cy="175" r="18" fill="#f1f5f9" stroke="#334155"/><text x="245" y="180" fill="#0f172a">E</text>
    <circle cx="328" cy="115" r="18" fill="#D55E00" stroke="#7c2d12"/><text x="328" y="120" fill="#fff">F</text>
  </g>
</svg>`,
    questions: [
      {
        id: 'acad-cs-q1',
        prompt: 'What is the minimum total edge weight from vertex A to vertex D in the graph?',
        options: ['7', '8', '9', '10'],
        correctIndex: 0,
        difficulty: 'medium',
        skillTag: 'graph-table',
        explanation: 'A→B (2) + B→C (1) + C→E (3) + E→D (1) = 7, which is strictly cheaper than A→B→D (2 + 7 = 9).',
      },
      {
        id: 'acad-cs-q2',
        prompt: 'Which path gives the minimum total cost from A to F, and what is its total weight?',
        options: [
          'A → B → D → F (weight 11)',
          'A → C → E → F (weight 14)',
          'A → B → C → E → F (weight 12)',
          'A → B → C → E → D → F (weight 9)',
        ],
        correctIndex: 3,
        difficulty: 'medium',
        skillTag: 'graph-table',
        explanation: 'Adding edge D→F (weight 2) to the shortest path to D (weight 7) yields total cost 9 via A→B→C→E→D→F.',
      },
      {
        id: 'acad-cs-q3',
        prompt: 'If all edge weights are ignored, what is the fewest-hop path length returned by BFS from A to F?',
        options: ['2 hops', '3 hops', '4 hops', '5 hops'],
        correctIndex: 1,
        difficulty: 'low',
        skillTag: 'rule-extraction',
        explanation: 'BFS reaches B and C at depth 1, D and E at depth 2, and F at depth 3 (e.g., A→B→D→F or A→C→E→F).',
      },
      {
        id: 'acad-cs-q4',
        prompt: 'When running Dijkstra’s algorithm starting at A, in what order are the first four vertices permanently finalized (settled)?',
        options: [
          'A, B, C, E',
          'A, B, D, F',
          'A, C, B, E',
          'A, B, C, D',
        ],
        correctIndex: 0,
        difficulty: 'high',
        skillTag: 'quantitative-model',
        explanation: 'Distances settled in order: A (0), B (2), C (3 via A→B→C, updating from 5), E (6 via A→B→C→E), D (7), F (9).',
      },
      {
        id: 'acad-cs-q5',
        prompt: 'A road map has V = 100,000 intersections and roughly E = 250,000 road segments (sparse). Which representation is most memory-efficient?',
        options: [
          'Adjacency matrix requiring O(V²) space',
          'Adjacency list requiring O(V + E) space',
          'Complete pairwise shortest-path table',
          'Dense incidence matrix of size V × E',
        ],
        correctIndex: 1,
        difficulty: 'low',
        skillTag: 'rule-extraction',
        explanation: 'An adjacency matrix would need 10¹⁰ entries, whereas an adjacency list stores only O(V + E) ≈ 350,000 entries.',
      },
      {
        id: 'acad-cs-q6',
        prompt: 'Why can Dijkstra’s algorithm return an incorrect answer when a graph contains negative edge weights?',
        options: [
          'Priority queues cannot store negative integers',
          'It assumes adding more edges can never decrease the distance to an already-settled vertex',
          'Negative weights cause DFS to loop infinitely',
          'Adjacency lists drop negative edges automatically',
        ],
        correctIndex: 1,
        difficulty: 'medium',
        skillTag: 'causal-logic',
        explanation: 'Greedy settling requires monotonicity: once a vertex is popped with minimum distance, no unseen longer path can beat it—an invariant broken by negative edges.',
      },
      {
        id: 'acad-cs-q7',
        prompt: 'What is the worst-case time complexity of binary-heap Dijkstra on a dense graph where E = Θ(V²)?',
        options: ['O(V)', 'O(V log V)', 'O(V²)', 'O(V² log V)'],
        correctIndex: 3,
        difficulty: 'high',
        skillTag: 'quantitative-model',
        explanation: 'Substituting E = V² into O((V + E) log V) gives O(V² log V).',
      },
    ],
  },
  {
    id: 'acad-stat-bayes',
    domain: 'Statistics',
    title: 'Conditional Probability & the Base-Rate Fallacy',
    estimatedMinutes: 10,
    bodyMarkdown: `When evaluating a diagnostic test, people routinely confuse two distinct conditional probabilities:

- **Sensitivity** $P(+ \\mid D)$: the probability a test returns positive *given that* the condition is truly present.
- **Positive Predictive Value (PPV)** $P(D \\mid +)$: the probability the condition is truly present *given that* the test returned positive.

Ignoring the **base rate** (prevalence) $P(D)$ leads to the **base-rate fallacy**. By Bayes' theorem:

$$P(D \\mid +) = \\frac{P(+ \\mid D)\\,P(D)}{P(+ \\mid D)\\,P(D) + P(+ \\mid \\neg D)\\,P(\\neg D)}$$

### Screening Cohort ($N = 10{,}000$)
A rapid screening assay has **90% sensitivity** and **95% specificity** ($P(- \\mid \\neg D) = 0.95$, so false-positive rate is 5%). In the general population, the true prevalence of the condition is **1%**.

| Test Result | Condition Present ($D$) | Condition Absent ($\\neg D$) | Row Total |
| :--- | :---: | :---: | :---: |
| **Positive (+)** | 90 (True Positive) | 495 (False Positive) | 585 |
| **Negative (−)** | 10 (False Negative) | 9,405 (True Negative) | 9,415 |
| **Column Total** | **100** | **9,900** | **10,000** |`,
    questions: [
      {
        id: 'acad-stat-q1',
        prompt: 'Using the screening table, approximately what is the probability that a randomly selected person who tests positive actually has the condition?',
        options: ['15.4%', '50.0%', '84.6%', '90.0%'],
        correctIndex: 0,
        difficulty: 'low',
        skillTag: 'graph-table',
        explanation: 'PPV = TP / (TP + FP) = 90 / 585 = 2/13 ≈ 15.38%.',
      },
      {
        id: 'acad-stat-q2',
        prompt: 'How many false positives would occur in the table if the test’s false-positive rate is 5%?',
        options: ['90', '495', '500', '585'],
        correctIndex: 1,
        difficulty: 'low',
        skillTag: 'quantitative-model',
        explanation: '5% of 9,900 healthy individuals = 0.05 × 9,900 = 495 false positives.',
      },
      {
        id: 'acad-stat-q3',
        prompt: 'Why is the positive predictive value (~15.4%) so much lower than the test’s 90% sensitivity?',
        options: [
          'The test fails to detect most sick individuals',
          'The healthy population is 99 times larger than the sick group, generating many more false positives than true positives',
          'Sensitivity and specificity must always sum to 100%',
          'Negative predictive value removes true positives from the denominator',
        ],
        correctIndex: 1,
        difficulty: 'medium',
        skillTag: 'causal-logic',
        explanation: 'Because the base rate is only 1%, even a small 5% error rate applied to 9,900 healthy people produces 495 false alarms vs. 90 true detections.',
      },
      {
        id: 'acad-stat-q4',
        prompt: 'Approximately what is the probability that someone who tests negative is genuinely free of the condition (NPV)?',
        options: ['90.0%', '95.0%', '98.9%', '99.9%'],
        correctIndex: 3,
        difficulty: 'medium',
        skillTag: 'graph-table',
        explanation: 'NPV = 9,405 / 9,415 ≈ 0.99894, or 99.9%.',
      },
      {
        id: 'acad-stat-q5',
        prompt: 'Suppose the same assay is used in a high-risk clinic where true prevalence is 10% instead of 1%. What is the new PPV?',
        options: ['15.4%', '50.0%', '66.7%', '90.0%'],
        correctIndex: 2,
        difficulty: 'high',
        skillTag: 'quantitative-model',
        explanation: 'In 10,000 clinic patients: 1,000 sick → 900 TP; 9,000 healthy → 450 FP. PPV = 900 / (900 + 450) = 900 / 1,350 = 66.7%.',
      },
      {
        id: 'acad-stat-q6',
        prompt: 'Two independent screening assays with identical specificity (95%) are administered sequentially, requiring a positive result on both. What is the probability a healthy person tests falsely positive on both?',
        options: ['0.25%', '2.5%', '5.0%', '9.75%'],
        correctIndex: 0,
        difficulty: 'high',
        skillTag: 'rule-extraction',
        explanation: 'Under independence, P(both false positive) = 0.05 × 0.05 = 0.0025 = 0.25%, sharply boosting PPV.',
      },
    ],
  },
  {
    id: 'acad-econ-tax',
    domain: 'Economics',
    title: 'Price Elasticity, Deadweight Loss & Tax Incidence',
    estimatedMinutes: 11,
    bodyMarkdown: `When a government imposes a per-unit excise tax $t$, the **statutory incidence** (whether buyers or sellers physically remit the tax) does **not** determine who bears the economic burden. Instead, burden falls more heavily on the **less elastic (steeper)** side of the market.

### Key Definitions
- **Point Price Elasticity of Demand:** $E_d = \\frac{dQ_d}{dP} \\cdot \\frac{P}{Q}$ (elastic if $|E_d| > 1$, inelastic if $|E_d| < 1$).
- **Tax Wedge:** After a specific tax $t$, the price buyers pay ($P_b$) exceeds the price sellers keep ($P_s$) by $P_b - P_s = t$.
- **Tax Revenue:** $R = t \\cdot Q_t$, transferred from market surplus to the government.
- **Deadweight Loss (DWL):** For linear demand and supply, the lost mutually beneficial trades form a triangle:

$$\\text{DWL} = \\frac{1}{2}\\,t\\,(Q^* - Q_t)$$

### Market Equations
Consider a competitive market described by:

$$Q_d = 100 - 2P, \\qquad Q_s = 2P - 20$$

Suppose a **$10 per-unit tax** is levied legally on sellers.`,
    visualSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 250" class="w-full max-w-md mx-auto">
  <rect width="380" height="250" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
  <!-- Axes: Q from 0..60 (x=55..345, ~4.83px/unit); P from 0..55 (y=205..30, ~3.18px/unit) -->
  <line x1="55" y1="205" x2="345" y2="205" stroke="#475569" stroke-width="1.6"/>
  <line x1="55" y1="205" x2="55" y2="28" stroke="#475569" stroke-width="1.6"/>
  <!-- Tax Revenue box: Q=0..30 (x=55..200), P=25..35 (y=125.5..93.7) -->
  <rect x="55" y="94" width="145" height="32" fill="#0072B2" fill-opacity="0.14"/>
  <!-- DWL triangle: (30,35), (40,30), (30,25) -->
  <polygon points="200,94 248,110 200,126" fill="#D55E00" fill-opacity="0.38" stroke="#D55E00" stroke-width="1.2"/>
  <!-- Demand: (0,50)->(55,46) to (60,20)->(345,141) -->
  <line x1="55" y1="46" x2="345" y2="141" stroke="#0072B2" stroke-width="2.5"/>
  <!-- Supply: (0,10)->(55,173) to (60,40)->(345,78) -->
  <line x1="55" y1="173" x2="345" y2="78" stroke="#009E73" stroke-width="2.5"/>
  <!-- Supply + tax: (0,20)->(55,141) to (50,45)->(297,62) -->
  <line x1="55" y1="141" x2="297" y2="62" stroke="#009E73" stroke-width="2" stroke-dasharray="5 3"/>
  <!-- Guides -->
  <g stroke="#64748b" stroke-dasharray="3 3" stroke-width="1">
    <line x1="200" y1="126" x2="200" y2="205"/>
    <line x1="248" y1="110" x2="248" y2="205"/>
  </g>
  <!-- Key points -->
  <circle cx="248" cy="110" r="4" fill="#0f172a"/>
  <circle cx="200" cy="94" r="3.5" fill="#0072B2"/>
  <circle cx="200" cy="126" r="3.5" fill="#009E73"/>
  <!-- Labels -->
  <text x="128" y="114" font-size="10" font-weight="700" fill="#0c4a6e" text-anchor="middle">Tax Revenue</text>
  <text x="234" y="88" font-size="10" font-weight="700" fill="#D55E00">DWL</text>
  <text x="48" y="98" font-size="10" fill="#0072B2" text-anchor="end">35</text>
  <text x="48" y="114" font-size="10" fill="#0f172a" text-anchor="end">30</text>
  <text x="48" y="130" font-size="10" fill="#009E73" text-anchor="end">25</text>
  <text x="200" y="220" font-size="10" font-weight="700" fill="#0f172a" text-anchor="middle">Qₜ=30</text>
  <text x="248" y="220" font-size="10" font-weight="700" fill="#0f172a" text-anchor="middle">Q*=40</text>
  <text x="330" y="131" font-size="10" font-weight="700" fill="#0072B2">D</text>
  <text x="332" y="72" font-size="10" font-weight="700" fill="#009E73">S</text>
  <text x="275" y="57" font-size="10" font-weight="700" fill="#009E73">S+t</text>
  <text x="200" y="238" font-size="11" font-weight="600" fill="#475569" text-anchor="middle">Quantity (Q)</text>
</svg>`,
    questions: [
      {
        id: 'acad-econ-q1',
        prompt: 'Before the tax, what are the equilibrium price P* and quantity Q*?',
        options: ['P* = 25, Q* = 50', 'P* = 30, Q* = 40', 'P* = 35, Q* = 30', 'P* = 40, Q* = 20'],
        correctIndex: 1,
        difficulty: 'low',
        skillTag: 'quantitative-model',
        explanation: 'Set Q_d = Q_s: 100 − 2P = 2P − 20 → 4P = 120 → P* = 30, Q* = 100 − 60 = 40.',
      },
      {
        id: 'acad-econ-q2',
        prompt: 'After the $10 per-unit tax, how much total tax revenue is collected?',
        options: ['$200', '$250', '$300', '$400'],
        correctIndex: 2,
        difficulty: 'low',
        skillTag: 'graph-table',
        explanation: 'At Q_t = 30 and t = $10, revenue R = 10 × 30 = $300.',
      },
      {
        id: 'acad-econ-q3',
        prompt: 'What is the deadweight loss (DWL) created by the $10 tax?',
        options: ['$25', '$50', '$100', '$150'],
        correctIndex: 1,
        difficulty: 'medium',
        skillTag: 'quantitative-model',
        explanation: 'DWL = ½ × t × (Q* − Q_t) = ½ × 10 × (40 − 30) = $50.',
      },
      {
        id: 'acad-econ-q4',
        prompt: 'How is the $10 tax burden economically divided between buyers and sellers?',
        options: [
          'Buyers pay $10, sellers pay $0',
          'Buyers pay $0, sellers pay $10',
          'Buyers pay $5, sellers pay $5',
          'Buyers pay $7.50, sellers pay $2.50',
        ],
        correctIndex: 2,
        difficulty: 'medium',
        skillTag: 'graph-table',
        explanation: 'P_b rises from 30 to 35 (+$5), while P_s falls from 30 to 25 (−$5). Equal slopes create a 50/50 split.',
      },
      {
        id: 'acad-econ-q5',
        prompt: 'What is the point price elasticity of demand at the pre-tax equilibrium (P* = 30, Q* = 40)?',
        options: ['−0.67', '−1.00', '−1.50', '−2.00'],
        correctIndex: 2,
        difficulty: 'high',
        skillTag: 'quantitative-model',
        explanation: 'E_d = (dQ_d/dP) × (P*/Q*) = (−2) × (30/40) = −1.50 (price-elastic).',
      },
      {
        id: 'acad-econ-q6',
        prompt: 'If the same $10 tax were placed legally on buyers instead of sellers, how would P_b, P_s, and DWL change?',
        options: [
          'Buyers would bear the entire $10 burden',
          'DWL would double',
          'P_b, P_s, Q_t, and DWL would remain identical',
          'Sellers would receive a higher net price of $35',
        ],
        correctIndex: 2,
        difficulty: 'medium',
        skillTag: 'rule-extraction',
        explanation: 'Economic tax incidence and deadweight loss depend only on demand and supply elasticities, never on statutory remission.',
      },
      {
        id: 'acad-econ-q7',
        prompt: 'If the tax is doubled from $10 to $20 (while quantity falls linearly to Q_t = 20), what happens to deadweight loss?',
        options: ['It stays $50', 'It doubles to $100', 'It triples to $150', 'It quadruples to $200'],
        correctIndex: 3,
        difficulty: 'high',
        skillTag: 'causal-logic',
        explanation: 'DWL grows with the square of the tax: ½ × 20 × (40 − 20) = $200 (4 × $50).',
      },
    ],
  },
  {
    id: 'acad-env-energy',
    domain: 'Environmental & Systems Engineering',
    title: 'Feedback Loops & Planetary Energy Balance',
    estimatedMinutes: 10,
    bodyMarkdown: `Systems engineers analyze complex environmental systems using **stocks** (stored quantities), **flows** (rates in and out), and **feedback loops**.

### 1. Steady-State Box Model & Residence Time
For a well-mixed reservoir with stock $M$, inflow $F_{\\text{in}}$, and outflow $F_{\\text{out}}$:

$$\\frac{dM}{dt} = F_{\\text{in}} - F_{\\text{out}}$$

At steady state ($F_{\\text{in}} = F_{\\text{out}} = F$), the **residence time** $\\tau = M / F$ represents the average time a unit remains in the stock. When $F_{\\text{out}} = M / \\tau$ with fixed $\\tau$, doubling the inflow eventually doubles the equilibrium stock.

### 2. Zero-Dimensional Radiative Energy Balance
The average solar flux absorbed by Earth's surface-atmosphere system depends on the solar constant $S_0 = 1{,}360\\text{ W/m}^2$ and planetary **albedo** $\\alpha$ (fraction reflected back to space):

$$E_{\\text{in}} = \\frac{S_0\\,(1 - \\alpha)}{4}$$

The factor of $4$ converts the cross-sectional disk area ($\\pi R^2$) to the total spherical surface area ($4\\pi R^2$).

### 3. Feedback Loops
- **Positive (amplifying) feedback:** An initial warming reduces ice cover, lowering $\\alpha$, which raises $E_{\\text{in}}$ and causes further warming (**ice–albedo feedback**).
- **Negative (stabilizing) feedback:** A warmer surface radiates more outgoing infrared energy ($\\sigma T^4$), pushing temperature back toward equilibrium (**Planck feedback**).`,
    visualSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 225" class="w-full max-w-md mx-auto">
  <rect width="380" height="225" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
  <!-- Incoming solar -->
  <line x1="72" y1="22" x2="72" y2="112" stroke="#E69F00" stroke-width="5"/>
  <polygon points="72,122 64,108 80,108" fill="#E69F00"/>
  <text x="72" y="16" font-size="10" font-weight="700" fill="#92400e" text-anchor="middle">S₀/4 = 340 W/m²</text>
  <!-- Reflected albedo arrow -->
  <path d="M 72 118 Q 100 66 138 30" fill="none" stroke="#64748b" stroke-width="2.5" stroke-dasharray="5 3"/>
  <polygon points="144,24 132,28 140,36" fill="#64748b"/>
  <text x="150" y="34" font-size="10" font-weight="600" fill="#475569">Reflected (α = 0.30)</text>
  <!-- Absorbed box -->
  <rect x="28" y="124" width="110" height="58" rx="8" fill="#0072B2" fill-opacity="0.14" stroke="#0072B2" stroke-width="2"/>
  <text x="83" y="148" font-size="11" font-weight="700" fill="#0c4a6e" text-anchor="middle">Surface Stock</text>
  <text x="83" y="165" font-size="10" fill="#334155" text-anchor="middle">Eᵢₙ = 238 W/m²</text>
  <!-- Feedback loop panel -->
  <rect x="190" y="72" width="166" height="122" rx="10" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="273" y="92" font-size="11" font-weight="700" fill="#0f172a" text-anchor="middle">Feedback Loop (+)</text>
  <rect x="218" y="102" width="110" height="24" rx="5" fill="#D55E00" fill-opacity="0.15" stroke="#D55E00"/>
  <text x="273" y="118" font-size="10" font-weight="600" fill="#9a3412" text-anchor="middle">Warming (+ΔT)</text>
  <rect x="218" y="156" width="110" height="24" rx="5" fill="#009E73" fill-opacity="0.15" stroke="#009E73"/>
  <text x="273" y="172" font-size="10" font-weight="600" fill="#065f46" text-anchor="middle">Less Ice (−α)</text>
  <!-- Loop arrows -->
  <path d="M 328 114 Q 348 140 331 164" fill="none" stroke="#D55E00" stroke-width="2"/>
  <polygon points="328,168 338,163 330,157" fill="#D55E00"/>
  <path d="M 218 168 Q 198 140 215 118" fill="none" stroke="#009E73" stroke-width="2"/>
  <polygon points="218,114 208,119 216,125" fill="#009E73"/>
  <!-- Connecting flow arrow -->
  <line x1="138" y1="153" x2="184" y2="153" stroke="#334155" stroke-width="1.8"/>
  <polygon points="190,153 181,148 181,158" fill="#334155"/>
  <text x="190" y="213" font-size="10" fill="#475569" text-anchor="middle">Radiative input &amp; ice–albedo amplification</text>
</svg>`,
    questions: [
      {
        id: 'acad-env-q1',
        prompt: 'Why is S₀ divided by 4 in the global average energy balance equation E_in = S₀(1 − α)/4?',
        options: [
          'Only one quarter of sunlight reaches the top of the atmosphere',
          'Earth has four distinct seasons each year',
          'It is the ratio of Earth’s illuminated disk area (πR²) to its full spherical surface area (4πR²)',
          'Three quarters of solar energy is absorbed by the oceans',
        ],
        correctIndex: 2,
        difficulty: 'low',
        skillTag: 'rule-extraction',
        explanation: 'The planet intercepts a beam of cross-sectional area πR² and distributes it over a sphere of area 4πR², giving a factor of 1/4.',
      },
      {
        id: 'acad-env-q2',
        prompt: 'If melting ice lowers planetary albedo α from 0.30 to 0.20 (with S₀ = 1,360 W/m²), how much does absorbed solar flux E_in increase?',
        options: ['+10 W/m²', '+24 W/m²', '+34 W/m²', '+136 W/m²'],
        correctIndex: 2,
        difficulty: 'medium',
        skillTag: 'quantitative-model',
        explanation: 'S₀/4 = 340 W/m². Absorbed energy increases from 340 × 0.70 = 238 W/m² to 340 × 0.80 = 272 W/m², a change of +34 W/m².',
      },
      {
        id: 'acad-env-q3',
        prompt: 'A carbon reservoir holds a steady-state stock M = 1,000 Gt with inflow F_in = 20 Gt/year. What is its residence time τ?',
        options: ['20 years', '40 years', '50 years', '100 years'],
        correctIndex: 2,
        difficulty: 'low',
        skillTag: 'quantitative-model',
        explanation: 'τ = M / F = 1,000 / 20 = 50 years.',
      },
      {
        id: 'acad-env-q4',
        prompt: 'If inflow into that reservoir permanently rises to 25 Gt/year while τ stays constant at 50 years, what is the new steady-state stock?',
        options: ['1,025 Gt', '1,125 Gt', '1,250 Gt', '1,500 Gt'],
        correctIndex: 2,
        difficulty: 'medium',
        skillTag: 'quantitative-model',
        explanation: 'At steady state, F_out = M\'/τ = F_in, so M\' = 25 × 50 = 1,250 Gt.',
      },
      {
        id: 'acad-env-q5',
        prompt: 'Why is the Planck radiation response (higher temperature → more outgoing infrared energy) classified as a negative feedback?',
        options: [
          'It causes global temperatures to drop below freezing',
          'It opposes the initial temperature perturbation and pulls the system back toward equilibrium',
          'It only operates during nighttime',
          'It reduces absorbed solar radiation by increasing cloud cover',
        ],
        correctIndex: 1,
        difficulty: 'low',
        skillTag: 'causal-logic',
        explanation: 'A negative (stabilizing) feedback counteracts the initial disturbance rather than amplifying it.',
      },
      {
        id: 'acad-env-q6',
        prompt: 'Which combination describes a system that experiences an initial warming but still converges to a new, finite equilibrium temperature?',
        options: [
          'Strong positive feedback with zero negative feedback',
          'Negative feedback dominating over positive feedback (net stabilizing response)',
          'Zero inflow and zero outflow',
          'Constant albedo equal to 1.0',
        ],
        correctIndex: 1,
        difficulty: 'high',
        skillTag: 'causal-logic',
        explanation: 'Positive feedback amplifies warming, but as long as net feedback remains stabilizing (negative dominates positive), the system settles at a higher finite equilibrium rather than running away.',
      },
    ],
  },
];
