import type { SyllabusConfig } from "@/types";

// GATE CS — Computer Science & Information Technology syllabus.
// Sourced verbatim from the official GATE 2027 CS syllabus (IIT Madras,
// Organizing Institute). Structured Subject (= official Section) → Topic →
// Subtopic. Update here to reflect future syllabus revisions.
export const CS_SYLLABUS: SyllabusConfig = [
  {
    id: "cs-mathematics",
    name: "Engineering Mathematics",
    topics: [
      {
        id: "cs-math-discrete",
        name: "Discrete Mathematics",
        subtopics: [
          { id: "cs-math-discrete-1", name: "Propositional & first order logic" },
          { id: "cs-math-discrete-2", name: "Sets, relations, functions, partial orders & lattices" },
          { id: "cs-math-discrete-3", name: "Monoids, groups" },
          { id: "cs-math-discrete-4", name: "Graphs: connectivity, matching, colouring" },
          { id: "cs-math-discrete-5", name: "Combinatorics: counting, recurrence relations, generating functions" },
        ],
      },
      {
        id: "cs-math-linalg",
        name: "Linear Algebra",
        subtopics: [
          { id: "cs-math-linalg-1", name: "Matrices, determinants" },
          { id: "cs-math-linalg-2", name: "System of linear equations" },
          { id: "cs-math-linalg-3", name: "Eigenvalues & eigenvectors" },
          { id: "cs-math-linalg-4", name: "LU decomposition" },
        ],
      },
      {
        id: "cs-math-calculus",
        name: "Calculus",
        subtopics: [
          { id: "cs-math-calculus-1", name: "Limits, continuity & differentiability" },
          { id: "cs-math-calculus-2", name: "Maxima & minima, mean value theorem" },
          { id: "cs-math-calculus-3", name: "Integration" },
        ],
      },
      {
        id: "cs-math-probstat",
        name: "Probability and Statistics",
        subtopics: [
          { id: "cs-math-probstat-1", name: "Random variables: uniform, normal, exponential, Poisson, binomial" },
          { id: "cs-math-probstat-2", name: "Mean, median, mode, standard deviation" },
          { id: "cs-math-probstat-3", name: "Conditional probability & Bayes theorem" },
        ],
      },
    ],
  },
  {
    id: "cs-digitallogic",
    name: "Digital Logic",
    topics: [
      {
        id: "cs-dl-boolean",
        name: "Boolean Algebra & Minimization",
        subtopics: [
          { id: "cs-dl-boolean-1", name: "Algebraic technique" },
          { id: "cs-dl-boolean-2", name: "Karnaugh map" },
          { id: "cs-dl-boolean-3", name: "Tabular method" },
        ],
      },
      { id: "cs-dl-combinational", name: "Design of Combinational Circuits" },
      { id: "cs-dl-sequential", name: "Design of Sequential Circuits" },
      { id: "cs-dl-numbersystems", name: "Number Representation & Arithmetic (Fixed & Floating Point)" },
    ],
  },
  {
    id: "cs-coa",
    name: "Computer Organization & Architecture",
    topics: [
      { id: "cs-coa-machine", name: "Instruction Set & Addressing Modes" },
      { id: "cs-coa-alu", name: "Design of Arithmetic and Logic Unit (ALU)" },
      {
        id: "cs-coa-control",
        name: "Design of Control Unit",
        subtopics: [
          { id: "cs-coa-control-1", name: "Hardwired control" },
          { id: "cs-coa-control-2", name: "Microprogrammed control" },
        ],
      },
      {
        id: "cs-coa-memory",
        name: "Memory Interfacing & Hierarchy",
        subtopics: [
          { id: "cs-coa-memory-1", name: "Performance" },
          { id: "cs-coa-memory-2", name: "Cache memory mapping" },
        ],
      },
      { id: "cs-coa-io", name: "I/O Interface (Interrupt & DMA)" },
      { id: "cs-coa-pipelining", name: "Instruction Pipelining & Pipeline Hazards" },
    ],
  },
  {
    id: "cs-dsa",
    name: "Programming & Data Structures",
    topics: [
      { id: "cs-dsa-programming", name: "Programming in C" },
      { id: "cs-dsa-recursion", name: "Recursion" },
      { id: "cs-dsa-structures", name: "Arrays, Stacks, Queues, Linked Lists" },
      { id: "cs-dsa-trees", name: "Trees, Binary Search Trees & Binary Heaps" },
      { id: "cs-dsa-graphs", name: "Graphs" },
    ],
  },
  {
    id: "cs-algorithms",
    name: "Algorithms",
    topics: [
      { id: "cs-algo-search", name: "Searching, Sorting & Hashing" },
      { id: "cs-algo-complexity", name: "Asymptotic Worst Case Time & Space Complexity" },
      {
        id: "cs-algo-design",
        name: "Algorithm Design Techniques",
        subtopics: [
          { id: "cs-algo-design-1", name: "Greedy algorithms" },
          { id: "cs-algo-design-2", name: "Dynamic programming" },
          { id: "cs-algo-design-3", name: "Divide-and-conquer" },
        ],
      },
      { id: "cs-algo-graphalgo", name: "Graph Traversals, Minimum Spanning Trees & Shortest Paths" },
    ],
  },
  {
    id: "cs-toc",
    name: "Theory of Computation",
    topics: [
      { id: "cs-toc-regular", name: "Regular Expressions & Finite Automata" },
      { id: "cs-toc-cfg", name: "Context-Free Grammars & Push-Down Automata" },
      { id: "cs-toc-languages", name: "Regular & Context-Free Languages, Pumping Lemma" },
      { id: "cs-toc-turing", name: "Turing Machines & Undecidability" },
    ],
  },
  {
    id: "cs-compiler",
    name: "Compiler Design",
    topics: [
      { id: "cs-cd-lexical", name: "Lexical Analysis, Parsing & Syntax-Directed Translation" },
      { id: "cs-cd-runtime", name: "Runtime Environments" },
      { id: "cs-cd-codegen", name: "Intermediate Code Generation" },
      {
        id: "cs-cd-optimization",
        name: "Local Optimisation & Data Flow Analyses",
        subtopics: [
          { id: "cs-cd-optimization-1", name: "Constant propagation" },
          { id: "cs-cd-optimization-2", name: "Liveness analysis" },
          { id: "cs-cd-optimization-3", name: "Common sub-expression elimination" },
        ],
      },
    ],
  },
  {
    id: "cs-os",
    name: "Operating System",
    topics: [
      { id: "cs-os-process", name: "System Calls, Processes, Threads & Inter-Process Communication" },
      { id: "cs-os-sync", name: "Concurrency, Synchronization & Deadlock" },
      { id: "cs-os-scheduling", name: "CPU and I/O Scheduling" },
      { id: "cs-os-memory", name: "Memory Management & Virtual Memory" },
      { id: "cs-os-filesystem", name: "File Systems" },
    ],
  },
  {
    id: "cs-databases",
    name: "Databases",
    topics: [
      {
        id: "cs-db-er",
        name: "ER Model & Relational Model",
        subtopics: [
          { id: "cs-db-er-1", name: "Relational algebra & tuple calculus" },
          { id: "cs-db-er-2", name: "SQL" },
        ],
      },
      { id: "cs-db-constraints", name: "Integrity Constraints & Normal Forms" },
      { id: "cs-db-indexing", name: "File Organization & Indexing (B and B+ Trees)" },
      { id: "cs-db-transactions", name: "Transactions & Concurrency Control" },
    ],
  },
  {
    id: "cs-networks",
    name: "Computer Networks",
    topics: [
      { id: "cs-net-layering", name: "Principles of Layering & Switching (Circuit, Packet, Virtual Circuit); Performance Metrics" },
      {
        id: "cs-net-datalink",
        name: "Data Link Layer",
        subtopics: [
          { id: "cs-net-datalink-1", name: "Error detection" },
          { id: "cs-net-datalink-2", name: "Medium Access Control" },
          { id: "cs-net-datalink-3", name: "Ethernet" },
        ],
      },
      {
        id: "cs-net-network",
        name: "Network Layer",
        subtopics: [
          { id: "cs-net-network-1", name: "Distance vector & link state routing" },
          { id: "cs-net-network-2", name: "IPv4: fragmentation, CIDR notation, NAT" },
        ],
      },
      { id: "cs-net-transport", name: "Transport Layer: TCP Flow & Congestion Control, Socket API" },
      { id: "cs-net-application", name: "DNS and HTTP" },
    ],
  },
  {
    id: "cs-aptitude",
    name: "General Aptitude",
    topics: [
      { id: "cs-ga-verbal", name: "Verbal Ability" },
      { id: "cs-ga-quant", name: "Quantitative Aptitude" },
      { id: "cs-ga-analytical", name: "Analytical Reasoning" },
      { id: "cs-ga-spatial", name: "Spatial Reasoning" },
    ],
  },
];
