import type { AcademicPassage } from './academicSchema';

export const ACADEMIC_PASSAGES_PART_1: AcademicPassage[] = [
  {
    id: 'acad-math-vectors',
    domain: 'Mathematics',
    title: '2D & 3D Vector Dot and Cross Products',
    estimatedMinutes: 11,
    bodyMarkdown: `In analytical geometry and mechanics, vectors encode both **magnitude** and **direction**. Two fundamental operations combine vectors in different ways depending on whether the problem asks for alignment or perpendicular area.

### 1. Dot Product (Scalar Product)
For vectors $\\mathbf{a} = (a_x, a_y, a_z)$ and $\\mathbf{b} = (b_x, b_y, b_z)$, the **dot product** returns a scalar:

$$\\mathbf{a} \\cdot \\mathbf{b} = a_x b_x + a_y b_y + a_z b_z = \\|\\mathbf{a}\\|\\,\\|\\mathbf{b}\\|\\cos\\theta$$

where $\\theta$ is the angle between the two vectors ($0^\\circ \\le \\theta \\le 180^\\circ$). Two nonzero vectors are **orthogonal** (perpendicular) if and only if $\\mathbf{a} \\cdot \\mathbf{b} = 0$. The signed **scalar projection** of $\\mathbf{b}$ onto $\\mathbf{a}$ is:

$$\\text{proj}_{\\mathbf{a}}(\\mathbf{b}) = \\frac{\\mathbf{a} \\cdot \\mathbf{b}}{\\|\\mathbf{a}\\|}$$

### 2. Cross Product (Vector Product)
In three dimensions, the **cross product** returns a vector perpendicular to both $\\mathbf{a}$ and $\\mathbf{b}$:

$$\\mathbf{a} \\times \\mathbf{b} = (a_y b_z - a_z b_y,\\; a_z b_x - a_x b_z,\\; a_x b_y - a_y b_x)$$

Its magnitude equals the **area of the parallelogram** spanned by $\\mathbf{a}$ and $\\mathbf{b}$: $\\|\\mathbf{a} \\times \\mathbf{b}\\| = \\|\\mathbf{a}\\|\\,\\|\\mathbf{b}\\|\\sin\\theta$. Note that the cross product is **anti-commutative**: $\\mathbf{b} \\times \\mathbf{a} = -(\\mathbf{a} \\times \\mathbf{b})$.

### Worked Reference Vectors
Consider $\\mathbf{a} = (3, 4, 0)$ and $\\mathbf{b} = (1, 2, 2)$ in 3D space, while the diagram below illustrates a separate 2D pair $\\mathbf{u} = (4, 1)$ and $\\mathbf{v} = (2, 3)$ in the first quadrant.`,
    visualSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 260" class="w-full max-w-md mx-auto">
  <rect width="380" height="260" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
  <!-- Grid lines (origin at 55,215; 1 unit = 48px) -->
  <g stroke="#e2e8f0" stroke-width="1">
    <line x1="55" y1="23" x2="55" y2="215"/>
    <line x1="103" y1="23" x2="103" y2="215"/>
    <line x1="151" y1="23" x2="151" y2="215"/>
    <line x1="199" y1="23" x2="199" y2="215"/>
    <line x1="247" y1="23" x2="247" y2="215"/>
    <line x1="295" y1="23" x2="295" y2="215"/>
    <line x1="55" y1="215" x2="343" y2="215"/>
    <line x1="55" y1="167" x2="343" y2="167"/>
    <line x1="55" y1="119" x2="343" y2="119"/>
    <line x1="55" y1="71" x2="343" y2="71"/>
    <line x1="55" y1="23" x2="343" y2="23"/>
  </g>
  <!-- Axes -->
  <line x1="55" y1="215" x2="343" y2="215" stroke="#475569" stroke-width="1.8"/>
  <line x1="55" y1="215" x2="55" y2="23" stroke="#475569" stroke-width="1.8"/>
  <!-- Shaded parallelogram spanned by u=(4,1) and v=(2,3) -->
  <polygon points="55,215 247,167 343,23 151,71" fill="#0072B2" fill-opacity="0.10" stroke="#0072B2" stroke-dasharray="4 3" stroke-width="1.2"/>
  <!-- Projection drop line from v to u -->
  <line x1="151" y1="71" x2="179" y2="184" stroke="#64748b" stroke-dasharray="3 3" stroke-width="1.5"/>
  <!-- Vector u = (4,1) -> (247,167) -->
  <line x1="55" y1="215" x2="241" y2="168.5" stroke="#0072B2" stroke-width="3" stroke-linecap="round"/>
  <polygon points="247,167 236,164 239,174" fill="#0072B2"/>
  <!-- Vector v = (2,3) -> (151,71) -->
  <line x1="55" y1="215" x2="147" y2="77" stroke="#D55E00" stroke-width="3" stroke-linecap="round"/>
  <polygon points="151,71 141,77 150,82" fill="#D55E00"/>
  <!-- Labels -->
  <text x="253" y="172" font-size="12" font-weight="700" fill="#0072B2">u = (4, 1)</text>
  <text x="148" y="61" font-size="12" font-weight="700" fill="#D55E00" text-anchor="end">v = (2, 3)</text>
  <text x="108" y="182" font-size="12" font-style="italic" fill="#334155">θ</text>
  <text x="196" y="106" font-size="11" fill="#334155">Parallelogram</text>
  <text x="48" y="232" font-size="11" fill="#475569">0</text>
  <text x="148" y="232" font-size="11" fill="#475569">2</text>
  <text x="244" y="232" font-size="11" fill="#475569">4</text>
  <text x="38" y="171" font-size="11" fill="#475569">1</text>
  <text x="38" y="123" font-size="11" fill="#475569">2</text>
  <text x="38" y="75" font-size="11" fill="#475569">3</text>
  <text x="328" y="234" font-size="11" font-weight="600" fill="#475569">x</text>
  <text x="36" y="34" font-size="11" font-weight="600" fill="#475569">y</text>
</svg>`,
    questions: [
      {
        id: 'acad-math-q1',
        prompt: 'What is the dot product a · b for the reference vectors a = (3, 4, 0) and b = (1, 2, 2)?',
        options: ['7', '9', '11', '15'],
        correctIndex: 2,
        difficulty: 'low',
        skillTag: 'quantitative-model',
        explanation: 'a · b = (3)(1) + (4)(2) + (0)(2) = 3 + 8 + 0 = 11.',
      },
      {
        id: 'acad-math-q2',
        prompt: 'What is the scalar projection of b = (1, 2, 2) onto a = (3, 4, 0)?',
        options: ['11/3', '11/5', '5/3', '3'],
        correctIndex: 1,
        difficulty: 'low',
        skillTag: 'quantitative-model',
        explanation: '||a|| = √(3² + 4² + 0²) = 5. Therefore proj_a(b) = (a · b) / ||a|| = 11/5 = 2.2.',
      },
      {
        id: 'acad-math-q3',
        prompt: 'Which vector equals the cross product a × b?',
        options: ['(8, −6, 2)', '(−8, 6, −2)', '(8, 6, 2)', '(6, −8, 2)'],
        correctIndex: 0,
        difficulty: 'medium',
        skillTag: 'quantitative-model',
        explanation: 'a × b = (4·2 − 0·2, 0·1 − 3·2, 3·2 − 4·1) = (8, −6, 2).',
      },
      {
        id: 'acad-math-q4',
        prompt: 'What is the area of the shaded parallelogram spanned by u = (4, 1) and v = (2, 3) in the figure?',
        options: ['5 square units', '10 square units', '11 square units', '14 square units'],
        correctIndex: 1,
        difficulty: 'medium',
        skillTag: 'graph-table',
        explanation: 'Treating u and v as 3D vectors with z = 0, ||u × v|| = |u_x v_y − u_y v_x| = |4(3) − 1(2)| = |12 − 2| = 10.',
      },
      {
        id: 'acad-math-q5',
        prompt: 'For which value of k is the vector (2, −1, k) orthogonal to (3, 4, 2)?',
        options: ['−2', '−1', '1', '2'],
        correctIndex: 1,
        difficulty: 'medium',
        skillTag: 'rule-extraction',
        explanation: 'Orthogonality requires dot product = 0: 2(3) + (−1)(4) + k(2) = 6 − 4 + 2k = 0 → 2k = −2 → k = −1.',
      },
      {
        id: 'acad-math-q6',
        prompt: 'If a nonzero vector c satisfies c · a = 0 and c · b = 0, and a × b ≠ 0, what must be true about c?',
        options: [
          'c has the same magnitude as a × b',
          'c is a nonzero scalar multiple of a × b',
          'c lies strictly in the plane spanned by a and b',
          'The angle between a and b must be 90°',
        ],
        correctIndex: 1,
        difficulty: 'high',
        skillTag: 'causal-logic',
        explanation: 'In 3D space, two non-parallel vectors span a plane whose normal line is unique. Since a × b is perpendicular to both a and b, any other vector orthogonal to both must be parallel to (a scalar multiple of) a × b.',
      },
      {
        id: 'acad-math-q7',
        prompt: 'What is the cosine of the angle θ between a = (3, 4, 0) and b = (1, 2, 2)?',
        options: ['11/15', '11/25', '2/3', '4/5'],
        correctIndex: 0,
        difficulty: 'high',
        skillTag: 'quantitative-model',
        explanation: '||a|| = 5 and ||b|| = √(1 + 4 + 4) = 3, so ||a||·||b|| = 15. Thus cos θ = (a · b)/(||a||·||b||) = 11/15.',
      },
    ],
  },
  {
    id: 'acad-phys-fluids',
    domain: 'Physics',
    title: 'Fluid Pressure, Buoyancy & Layered Density',
    estimatedMinutes: 11,
    bodyMarkdown: `In a static incompressible fluid, pressure increases linearly with depth because each horizontal slice supports the weight of the fluid column above it.

### 1. Hydrostatic Pressure
At depth $h$ beneath an open surface exposed to atmospheric pressure $P_0$:

$$P_{\\text{abs}} = P_0 + \\rho g h, \\qquad P_{\\text{gauge}} = \\rho g h$$

For multiple immiscible fluid layers stacked without mixing, total gauge pressure at the bottom is simply the **sum** of each layer's contribution: $\\sum_i \\rho_i g h_i$.

### 2. Archimedes' Principle (Buoyancy)
A body of total volume $V$ placed in a fluid of density $\\rho_f$ experiences an upward **buoyant force** equal to the weight of the displaced fluid:

$$F_B = \\rho_f g V_{\\text{disp}}$$

- If $\\rho_{\\text{obj}} < \\rho_f$, the object floats with submerged fraction $f = \\rho_{\\text{obj}} / \\rho_f$.
- If $\\rho_{\\text{obj}} = \\rho_f$, it is **neutrally buoyant** anywhere inside the fluid.
- If $\\rho_{\\text{obj}} > \\rho_f$, it sinks with apparent weight $W_{\\text{app}} = W - F_B$.

Use $g = 10\\text{ m/s}^2$, $P_0 = 100\\text{ kPa}$, and the tank parameters illustrated below.`,
    visualSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 250" class="w-full max-w-md mx-auto">
  <rect width="380" height="250" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
  <!-- Atmosphere arrow -->
  <text x="160" y="28" font-size="11" font-weight="600" fill="#334155" text-anchor="middle">P₀ = 100 kPa</text>
  <line x1="160" y1="34" x2="160" y2="52" stroke="#475569" stroke-width="1.6"/>
  <polygon points="160,56 155,48 165,48" fill="#475569"/>
  <!-- Oil Layer (2m -> 64px) -->
  <rect x="70" y="58" width="180" height="64" fill="#E69F00" fill-opacity="0.32" stroke="#b45309" stroke-width="1"/>
  <text x="160" y="92" font-size="11" font-weight="700" fill="#78350f" text-anchor="middle">Oil: ρ = 800 kg/m³</text>
  <!-- Water Layer (3m -> 96px) -->
  <rect x="70" y="122" width="180" height="96" fill="#0072B2" fill-opacity="0.24" stroke="#0072B2" stroke-width="1"/>
  <text x="160" y="160" font-size="11" font-weight="700" fill="#0c4a6e" text-anchor="middle">Water: ρ = 1000 kg/m³</text>
  <!-- Submerged Cube -->
  <rect x="136" y="175" width="48" height="36" rx="3" fill="#475569" stroke="#0f172a" stroke-width="1.5"/>
  <text x="160" y="197" font-size="10" font-weight="700" fill="#f8fafc" text-anchor="middle">Cube</text>
  <!-- Tank walls -->
  <polyline points="70,50 70,218 250,218 250,50" fill="none" stroke="#0f172a" stroke-width="3"/>
  <!-- Depth brackets -->
  <line x1="264" y1="58" x2="274" y2="58" stroke="#475569"/>
  <line x1="264" y1="122" x2="274" y2="122" stroke="#475569"/>
  <line x1="264" y1="218" x2="274" y2="218" stroke="#475569"/>
  <line x1="269" y1="58" x2="269" y2="218" stroke="#475569"/>
  <text x="282" y="94" font-size="11" fill="#334155">h₁ = 2.0 m</text>
  <text x="282" y="174" font-size="11" fill="#334155">h₂ = 3.0 m</text>
  <!-- Point labels -->
  <circle cx="92" cy="122" r="3.5" fill="#D55E00"/>
  <text x="54" y="126" font-size="11" font-weight="700" fill="#D55E00">X</text>
  <circle cx="92" cy="218" r="3.5" fill="#D55E00"/>
  <text x="54" y="222" font-size="11" font-weight="700" fill="#D55E00">Y</text>
</svg>`,
    questions: [
      {
        id: 'acad-phys-q1',
        prompt: 'What is the absolute pressure at point X on the oil–water interface?',
        options: ['16 kPa', '108 kPa', '116 kPa', '120 kPa'],
        correctIndex: 2,
        difficulty: 'low',
        skillTag: 'graph-table',
        explanation: 'Oil contributes ρ_oil·g·h₁ = 800 × 10 × 2.0 = 16,000 Pa = 16 kPa. Adding P₀ = 100 kPa gives 116 kPa.',
      },
      {
        id: 'acad-phys-q2',
        prompt: 'What is the gauge pressure at the tank bottom (point Y)?',
        options: ['30 kPa', '40 kPa', '46 kPa', '146 kPa'],
        correctIndex: 2,
        difficulty: 'medium',
        skillTag: 'quantitative-model',
        explanation: 'Gauge pressure excludes atmospheric pressure: 16 kPa (oil) + 1000 × 10 × 3.0 Pa (30 kPa water) = 46 kPa.',
      },
      {
        id: 'acad-phys-q3',
        prompt: 'A rigid cube of volume V = 0.05 m³ is completely submerged in the water layer. What upward buoyant force acts on it?',
        options: ['50 N', '400 N', '500 N', '600 N'],
        correctIndex: 2,
        difficulty: 'low',
        skillTag: 'quantitative-model',
        explanation: 'F_B = ρ_w · g · V = 1000 × 10 × 0.05 = 500 N.',
      },
      {
        id: 'acad-phys-q4',
        prompt: 'If the submerged cube has mass 60 kg, what is its apparent weight while suspended inside the water layer?',
        options: ['100 N', '200 N', '500 N', '600 N'],
        correctIndex: 0,
        difficulty: 'medium',
        skillTag: 'quantitative-model',
        explanation: 'True weight W = mg = 60 × 10 = 600 N. Apparent weight W_app = W − F_B = 600 − 500 = 100 N.',
      },
      {
        id: 'acad-phys-q5',
        prompt: 'A wooden block of density 750 kg/m³ floats at the surface of a separate tank of pure water (1000 kg/m³). What percentage of its volume stays submerged?',
        options: ['25%', '50%', '75%', '93.75%'],
        correctIndex: 2,
        difficulty: 'low',
        skillTag: 'rule-extraction',
        explanation: 'Submerged fraction f = ρ_obj / ρ_f = 750 / 1000 = 0.75 = 75%.',
      },
      {
        id: 'acad-phys-q6',
        prompt: 'If the same 750 kg/m³ wooden block is placed in pure oil (800 kg/m³) instead of water, how does its equilibrium position change?',
        options: [
          'It sinks completely to the bottom',
          'It floats higher, with less volume submerged',
          'It floats lower, with 93.75% of its volume submerged',
          'It remains at the exact same submerged fraction of 75%',
        ],
        correctIndex: 2,
        difficulty: 'medium',
        skillTag: 'causal-logic',
        explanation: 'Because 750 < 800, it still floats, but needs a larger submerged fraction to displace its weight: 750/800 = 0.9375 = 93.75%.',
      },
      {
        id: 'acad-phys-q7',
        prompt: 'Salt is dissolved into the water layer until its density reaches 1200 kg/m³. What happens to the 60 kg, 0.05 m³ cube?',
        options: [
          'It accelerates to the bottom faster',
          'It becomes neutrally buoyant inside the salt water',
          'It floats strictly above the oil layer',
          'Its true mass decreases to match the fluid',
        ],
        correctIndex: 1,
        difficulty: 'high',
        skillTag: 'causal-logic',
        explanation: 'The cube density is m/V = 60 / 0.05 = 1200 kg/m³, matching the salt water density. Therefore F_B = 1200 × 10 × 0.05 = 600 N = mg (neutral buoyancy).',
      },
    ],
  },
  {
    id: 'acad-bus-eoq',
    domain: 'Business Administration',
    title: 'Inventory Cost & Economic Order Quantity (EOQ)',
    estimatedMinutes: 10,
    bodyMarkdown: `Operations managers balance two opposing inventory costs every time they replenish stock:

- **Annual Ordering Cost:** Placing small orders frequently raises shipping, receiving, and administrative expenses. If annual demand is $D$, order quantity is $Q$, and fixed cost per order is $S$, annual ordering cost is $\\frac{D}{Q}S$.
- **Annual Holding Cost:** Ordering large batches ties up capital, warehouse space, and insurance. With annual holding cost $H$ per unit, average inventory (assuming steady depletion from $Q$ to $0$) is $\\frac{Q}{2}$, so annual holding cost is $\\frac{Q}{2}H$.

Excluding the base purchase price of units, the total variable inventory cost is:

$$TC(Q) = \\frac{D}{Q}S + \\frac{Q}{2}H$$

Setting the derivative $\\frac{dTC}{dQ} = 0$ yields the **Economic Order Quantity (EOQ)**:

$$Q^* = \\sqrt{\\frac{2DS}{H}}$$

A key property of $Q^*$ is that annual ordering cost **equals** annual holding cost at the minimum total cost.

### Case Study Parameters
A regional electronics distributor sells **$D = 1{,}800$ units/year** (300 operating days), incurs **$S = \\$100$ per order**, and pays **$H = \\$4$ per unit-year** to hold stock.`,
    visualSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 245" class="w-full max-w-md mx-auto">
  <rect width="380" height="245" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
  <!-- Axes (x: 55..350 -> Q=0..650; y: 205..30 -> $=0..2000) -->
  <line x1="55" y1="205" x2="350" y2="205" stroke="#475569" stroke-width="1.6"/>
  <line x1="55" y1="205" x2="55" y2="28" stroke="#475569" stroke-width="1.6"/>
  <!-- Grid y -->
  <g stroke="#e2e8f0" stroke-width="1">
    <line x1="55" y1="152" x2="350" y2="152"/>
    <line x1="55" y1="100" x2="350" y2="100"/>
    <line x1="55" y1="47" x2="350" y2="47"/>
  </g>
  <!-- Holding cost line: (0,0) -> (600,1200) -->
  <line x1="55" y1="205" x2="327" y2="100" stroke="#009E73" stroke-width="2.4"/>
  <!-- Ordering cost curve: Q=100->1800, 150->1200, 200->900, 300->600, 450->400, 600->300 -->
  <path d="M 100 47 Q 140 120 191 152 Q 250 174 327 179" fill="none" stroke="#D55E00" stroke-width="2.4"/>
  <!-- Total cost curve: Q=150->1500, 200->1300, 300->1200, 450->1300, 600->1500 -->
  <path d="M 123 73 Q 155 96 191 100 Q 245 98 327 73" fill="none" stroke="#0072B2" stroke-width="2.8"/>
  <!-- EOQ marker at Q=300 (x=191) -->
  <line x1="191" y1="205" x2="191" y2="100" stroke="#475569" stroke-dasharray="4 3" stroke-width="1.3"/>
  <circle cx="191" cy="100" r="4.5" fill="#0072B2"/>
  <circle cx="191" cy="152" r="4" fill="#0f172a"/>
  <!-- Labels -->
  <text x="191" y="220" font-size="11" font-weight="700" fill="#0f172a" text-anchor="middle">Q* = 300</text>
  <text x="327" y="220" font-size="11" fill="#475569" text-anchor="middle">600</text>
  <text x="55" y="220" font-size="11" fill="#475569" text-anchor="middle">0</text>
  <text x="48" y="156" font-size="10" fill="#475569" text-anchor="end">$600</text>
  <text x="48" y="104" font-size="10" fill="#475569" text-anchor="end">$1200</text>
  <text x="48" y="51" font-size="10" fill="#475569" text-anchor="end">$1800</text>
  <text x="200" y="237" font-size="11" font-weight="600" fill="#475569" text-anchor="middle">Order Quantity (Q)</text>
  <!-- Legend -->
  <text x="268" y="64" font-size="10" font-weight="700" fill="#0072B2">Total Cost</text>
  <text x="276" y="128" font-size="10" font-weight="700" fill="#009E73">Holding</text>
  <text x="276" y="191" font-size="10" font-weight="700" fill="#D55E00">Ordering</text>
</svg>`,
    questions: [
      {
        id: 'acad-bus-q1',
        prompt: 'Using the distributor parameters (D = 1,800, S = $100, H = $4), what is the Economic Order Quantity Q*?',
        options: ['150 units', '250 units', '300 units', '450 units'],
        correctIndex: 2,
        difficulty: 'low',
        skillTag: 'quantitative-model',
        explanation: 'Q* = √(2 × 1800 × 100 / 4) = √(360,000 / 4) = √90,000 = 300 units.',
      },
      {
        id: 'acad-bus-q2',
        prompt: 'At the optimal order quantity Q* = 300, what is the total annual variable inventory cost (ordering + holding)?',
        options: ['$600', '$900', '$1,200', '$1,500'],
        correctIndex: 2,
        difficulty: 'medium',
        skillTag: 'graph-table',
        explanation: 'Ordering cost = (1800/300) × $100 = $600. Holding cost = (300/2) × $4 = $600. Total = $1,200.',
      },
      {
        id: 'acad-bus-q3',
        prompt: 'With 300 operating days per year, how many days pass between consecutive orders at Q* = 300?',
        options: ['30 days', '45 days', '50 days', '60 days'],
        correctIndex: 2,
        difficulty: 'medium',
        skillTag: 'quantitative-model',
        explanation: 'The firm places 1,800 / 300 = 6 orders per year, so cycle length = 300 / 6 = 50 operating days.',
      },
      {
        id: 'acad-bus-q4',
        prompt: 'If the distributor doubles the order size to Q = 600 units, how much higher is the total annual variable cost compared with Q*?',
        options: ['$150 higher', '$300 higher', '$600 higher', '$900 higher'],
        correctIndex: 1,
        difficulty: 'medium',
        skillTag: 'quantitative-model',
        explanation: 'At Q = 600: ordering = (1800/600)×100 = $300; holding = (600/2)×4 = $1,200; total = $1,500, which is $300 above $1,200.',
      },
      {
        id: 'acad-bus-q5',
        prompt: 'If annual demand D quadruples while S and H stay constant, how does the optimal order quantity Q* change?',
        options: ['It increases by 50%', 'It doubles (×2)', 'It quadruples (×4)', 'It stays unchanged'],
        correctIndex: 1,
        difficulty: 'high',
        skillTag: 'rule-extraction',
        explanation: 'Because Q* is proportional to √D, multiplying D by 4 multiplies Q* by √4 = 2.',
      },
      {
        id: 'acad-bus-q6',
        prompt: 'Why is the total cost curve relatively flat near Q* = 300?',
        options: [
          'Purchase price discounts cancel out ordering costs',
          'At Q*, marginal increases in holding cost are nearly offset by marginal savings in ordering cost',
          'Average inventory stops rising once Q exceeds Q*',
          'Ordering cost becomes zero beyond Q*',
        ],
        correctIndex: 1,
        difficulty: 'high',
        skillTag: 'causal-logic',
        explanation: 'Near the minimum where dTC/dQ = 0, small deviations around Q* create roughly equal and opposite changes in ordering and holding costs, keeping TC(Q) relatively insensitive.',
      },
    ],
  },
  {
    id: 'acad-soc-design',
    domain: 'Social Sciences',
    title: 'Experimental vs. Quasi-Experimental Research Design',
    estimatedMinutes: 9,
    bodyMarkdown: `Establishing **causality**—rather than mere correlation—requires estimating the *counterfactual*: what would have happened to the treated group in the absence of the intervention?

### Core Identification Strategies
| Design | Assignment Rule | Primary Identification Assumption | Main Threat to Validity |
| :--- | :--- | :--- | :--- |
| **Randomized Controlled Trial (RCT)** | Random coin flip / lottery | Treated & control are identical in expectation | Attrition, spillover, Hawthorne effect |
| **Difference-in-Differences (DiD)** | Pre/post comparison across two groups | **Parallel trends** absent the intervention | Group-specific shocks during study window |
| **Regression Discontinuity (RDD)** | Strict cutoff on a running score | Units just above & below cutoff are comparable | Manipulation of scores right at the cutoff |
| **Observational Matching** | Self-selection matched on observed traits | No unobserved confounders affect both treatment & outcome | Hidden / omitted variable bias |

### Policy Evaluation Example
A municipality offers an optional evening math tutoring program. In a **naive comparison**, tutoring participants score higher than non-participants at semester's end. However, motivated students may have opted in voluntarily (**selection bias**).

To address this, analysts compare average test scores **before and after** a tutoring expansion in District A (treated) versus neighboring District B (control), where pre-expansion trajectories were parallel:

| District | Pre-Program Mean | Post-Program Mean | Change |
| :--- | :---: | :---: | :---: |
| **District A (Treated)** | 62 | 74 | +12 |
| **District B (Control)** | 58 | 63 | +5 |

Researchers also verify whether students in District A changed their behavior simply because they knew they were being monitored (**Hawthorne effect**) and whether lower-scoring students dropped out before the final exam (**differential attrition**).`,
    questions: [
      {
        id: 'acad-soc-q1',
        prompt: 'Based on the District A vs. District B table, what is the Difference-in-Differences (DiD) estimate of the tutoring program’s effect?',
        options: ['+4 points', '+5 points', '+7 points', '+12 points'],
        correctIndex: 2,
        difficulty: 'low',
        skillTag: 'graph-table',
        explanation: 'DiD = (74 − 62) − (63 − 58) = 12 − 5 = +7 points.',
      },
      {
        id: 'acad-soc-q2',
        prompt: 'Why can a naive post-program comparison between voluntary participants and non-participants mislead policymakers?',
        options: [
          'Randomization always exaggerates small effects',
          'Self-selection introduces baseline differences such as motivation or prior preparation',
          'Control groups cannot be measured after an intervention',
          'Post-program scores have smaller variance than pre-program scores',
        ],
        correctIndex: 1,
        difficulty: 'low',
        skillTag: 'causal-logic',
        explanation: 'Selection bias occurs when unobserved traits (like motivation) influence both opting into the program and final exam performance.',
      },
      {
        id: 'acad-soc-q3',
        prompt: 'Which assumption is MOST critical for the +7 DiD estimate to reflect a true causal effect?',
        options: [
          'District A and District B must have identical pre-program mean scores (both 62)',
          'Without the tutoring program, District A and District B would have experienced the same score trend',
          'Every student in District A must complete all tutoring sessions',
          'The tutoring program must be assigned randomly inside District B',
        ],
        correctIndex: 1,
        difficulty: 'medium',
        skillTag: 'rule-extraction',
        explanation: 'DiD permits different baseline levels (62 vs. 58) as long as the parallel-trends assumption holds.',
      },
      {
        id: 'acad-soc-q4',
        prompt: 'Suppose District A simultaneously hired new textbooks and shorter class sizes right when tutoring began. What happens to the DiD estimate?',
        options: [
          'It remains unbiased because baseline scores were subtracted',
          'It likely overstates the causal effect of tutoring by confounding it with other District A shocks',
          'It becomes identical to an RCT estimate',
          'It automatically drops to zero',
        ],
        correctIndex: 1,
        difficulty: 'medium',
        skillTag: 'causal-logic',
        explanation: 'Group-specific shocks occurring alongside the treatment violate parallel trends and confound the DiD estimate.',
      },
      {
        id: 'acad-soc-q5',
        prompt: 'A scholarship is awarded strictly to applicants scoring 70 or above on an entrance exam. Analysts compare outcomes of students scoring 69 vs. 70. Which design is this?',
        options: [
          'Randomized Controlled Trial (RCT)',
          'Difference-in-Differences (DiD)',
          'Regression Discontinuity Design (RDD)',
          'Cross-sectional Matching',
        ],
        correctIndex: 2,
        difficulty: 'low',
        skillTag: 'rule-extraction',
        explanation: 'RDD exploits a sharp threshold/cutoff on a continuous running score (70) to compare units just above and just below.',
      },
      {
        id: 'acad-soc-q6',
        prompt: 'In an RDD using a cutoff score of 70, which finding would MOST seriously undermine internal validity?',
        options: [
          'Students scoring 71 perform slightly better than students scoring 69',
          'Graders frequently bump 69s up to 70 so borderline students qualify for the scholarship',
          'Students scoring 95 outperform students scoring 45',
          'The scholarship affects students’ study hours after enrollment',
        ],
        correctIndex: 1,
        difficulty: 'high',
        skillTag: 'causal-logic',
        explanation: 'Precise manipulation of the running variable right at the cutoff destroys local comparability between students just below and just above 70.',
      },
    ],
  },
];
