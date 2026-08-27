import type { SyllabusConfig } from "@/types";

// GATE DA — Data Science & Artificial Intelligence syllabus.
// Sourced verbatim from the official GATE 2027 DA syllabus (IIT Madras,
// Organizing Institute). Structured Subject (= official Section) → Topic →
// Subtopic. Update here to reflect future syllabus revisions.
export const DA_SYLLABUS: SyllabusConfig = [
  {
    id: "da-probstat",
    name: "Probability and Statistics",
    topics: [
      {
        id: "da-ps-counting",
        name: "Counting & Probability Axioms",
        subtopics: [
          { id: "da-ps-counting-1", name: "Permutations & combinations" },
          { id: "da-ps-counting-2", name: "Probability axioms" },
          { id: "da-ps-counting-3", name: "Sample space, events, independent & mutually exclusive events" },
        ],
      },
      {
        id: "da-ps-joint",
        name: "Marginal, Conditional & Joint Probability",
        subtopics: [
          { id: "da-ps-joint-1", name: "Bayes theorem" },
          { id: "da-ps-joint-2", name: "Conditional expectation & variance" },
        ],
      },
      {
        id: "da-ps-descriptive",
        name: "Descriptive Statistics",
        subtopics: [
          { id: "da-ps-descriptive-1", name: "Mean, median, mode, standard deviation" },
          { id: "da-ps-descriptive-2", name: "Correlation & covariance" },
        ],
      },
      {
        id: "da-ps-discrete-rv",
        name: "Discrete Random Variables",
        subtopics: [
          { id: "da-ps-discrete-rv-1", name: "Probability mass functions" },
          { id: "da-ps-discrete-rv-2", name: "Uniform, Bernoulli, binomial distribution" },
        ],
      },
      {
        id: "da-ps-continuous-rv",
        name: "Continuous Random Variables",
        subtopics: [
          { id: "da-ps-continuous-rv-1", name: "Probability distribution function" },
          { id: "da-ps-continuous-rv-2", name: "Uniform, exponential, Poisson, normal, standard normal" },
          { id: "da-ps-continuous-rv-3", name: "t-distribution, chi-squared distribution" },
          { id: "da-ps-continuous-rv-4", name: "Cumulative distribution function, conditional PDF" },
        ],
      },
      {
        id: "da-ps-clt",
        name: "Central Limit Theorem & Hypothesis Testing",
        subtopics: [
          { id: "da-ps-clt-1", name: "Central limit theorem, confidence interval" },
          { id: "da-ps-clt-2", name: "z-test, t-test, chi-squared test" },
        ],
      },
    ],
  },
  {
    id: "da-linalg",
    name: "Linear Algebra",
    topics: [
      {
        id: "da-la-vs",
        name: "Vector Spaces",
        subtopics: [
          { id: "da-la-vs-1", name: "Subspaces" },
          { id: "da-la-vs-2", name: "Linear dependence & independence of vectors" },
        ],
      },
      {
        id: "da-la-matrix",
        name: "Matrices",
        subtopics: [
          { id: "da-la-matrix-1", name: "Projection, orthogonal, idempotent & partition matrices" },
          { id: "da-la-matrix-2", name: "Properties of matrices, quadratic forms" },
        ],
      },
      {
        id: "da-la-systems",
        name: "Systems of Linear Equations",
        subtopics: [
          { id: "da-la-systems-1", name: "Systems of linear equations & solutions" },
          { id: "da-la-systems-2", name: "Gaussian elimination" },
        ],
      },
      {
        id: "da-la-eigen",
        name: "Eigenvalues, Eigenvectors & Determinants",
        subtopics: [
          { id: "da-la-eigen-1", name: "Eigenvalues & eigenvectors" },
          { id: "da-la-eigen-2", name: "Determinant, rank, nullity, projections" },
        ],
      },
      {
        id: "da-la-decomposition",
        name: "Matrix Decompositions",
        subtopics: [
          { id: "da-la-decomposition-1", name: "LU decomposition" },
          { id: "da-la-decomposition-2", name: "Singular value decomposition" },
        ],
      },
    ],
  },
  {
    id: "da-calc",
    name: "Calculus and Optimization",
    topics: [
      {
        id: "da-co-func",
        name: "Functions of a Single Variable",
        subtopics: [
          { id: "da-co-func-1", name: "Limit, continuity & differentiability" },
          { id: "da-co-func-2", name: "Taylor series" },
        ],
      },
      {
        id: "da-co-opt",
        name: "Optimization",
        subtopics: [
          { id: "da-co-opt-1", name: "Maxima & minima" },
          { id: "da-co-opt-2", name: "Optimization involving a single variable" },
        ],
      },
    ],
  },
  {
    id: "da-dsa",
    name: "Programming, Data Structures & Algorithms",
    topics: [
      {
        id: "da-dsa-python",
        name: "Programming in Python",
      },
      {
        id: "da-dsa-basic",
        name: "Basic Data Structures",
        subtopics: [
          { id: "da-dsa-basic-1", name: "Stacks & queues" },
          { id: "da-dsa-basic-2", name: "Linked lists" },
          { id: "da-dsa-basic-3", name: "Trees & hash tables" },
        ],
      },
      {
        id: "da-dsa-search",
        name: "Search Algorithms",
        subtopics: [
          { id: "da-dsa-search-1", name: "Linear search" },
          { id: "da-dsa-search-2", name: "Binary search" },
        ],
      },
      {
        id: "da-dsa-sort",
        name: "Basic Sorting Algorithms",
        subtopics: [
          { id: "da-dsa-sort-1", name: "Selection sort, bubble sort, insertion sort" },
        ],
      },
      {
        id: "da-dsa-dc",
        name: "Divide and Conquer",
        subtopics: [
          { id: "da-dsa-dc-1", name: "Mergesort" },
          { id: "da-dsa-dc-2", name: "Quicksort" },
        ],
      },
      {
        id: "da-dsa-graph",
        name: "Graph Theory & Algorithms",
        subtopics: [
          { id: "da-dsa-graph-1", name: "Introduction to graph theory" },
          { id: "da-dsa-graph-2", name: "Basic graph algorithms: traversals & shortest path" },
        ],
      },
    ],
  },
  {
    id: "da-dbms",
    name: "Database Management & Warehousing",
    topics: [
      {
        id: "da-dbms-er",
        name: "ER Model & Relational Model",
        subtopics: [
          { id: "da-dbms-er-1", name: "Relational algebra & tuple calculus" },
          { id: "da-dbms-er-2", name: "SQL" },
        ],
      },
      {
        id: "da-dbms-constraints",
        name: "Integrity Constraints & Normal Forms",
      },
      {
        id: "da-dbms-fileorg",
        name: "File Organization, Indexing & Data Types",
      },
      {
        id: "da-dbms-transform",
        name: "Data Transformation",
        subtopics: [
          { id: "da-dbms-transform-1", name: "Normalization & discretization" },
          { id: "da-dbms-transform-2", name: "Sampling & compression" },
        ],
      },
      {
        id: "da-dbms-warehouse",
        name: "Data Warehouse Modeling",
        subtopics: [
          { id: "da-dbms-warehouse-1", name: "Schema for multidimensional data models" },
          { id: "da-dbms-warehouse-2", name: "Concept hierarchies" },
          { id: "da-dbms-warehouse-3", name: "Measures: categorization & computations" },
        ],
      },
    ],
  },
  {
    id: "da-ml",
    name: "Machine Learning",
    topics: [
      {
        id: "da-ml-supervised",
        name: "Supervised Learning",
        subtopics: [
          { id: "da-ml-supervised-1", name: "Regression & classification problems" },
          { id: "da-ml-supervised-2", name: "Simple & multiple linear regression, ridge regression" },
          { id: "da-ml-supervised-3", name: "Logistic regression" },
          { id: "da-ml-supervised-4", name: "k-nearest neighbour, naive Bayes classifier" },
          { id: "da-ml-supervised-5", name: "Linear discriminant analysis, support vector machine" },
          { id: "da-ml-supervised-6", name: "Decision trees" },
          { id: "da-ml-supervised-7", name: "Bias-variance trade-off" },
          { id: "da-ml-supervised-8", name: "Cross-validation: leave-one-out (LOO), k-folds" },
          { id: "da-ml-supervised-9", name: "Multi-layer perceptron, feed-forward neural network" },
        ],
      },
      {
        id: "da-ml-unsupervised",
        name: "Unsupervised Learning",
        subtopics: [
          { id: "da-ml-unsupervised-1", name: "Clustering algorithms: k-means/k-medoid" },
          { id: "da-ml-unsupervised-2", name: "Hierarchical clustering: single-linkage, multiple-linkage" },
          { id: "da-ml-unsupervised-3", name: "Dimensionality reduction: principal component analysis" },
        ],
      },
    ],
  },
  {
    id: "da-ai",
    name: "AI",
    topics: [
      {
        id: "da-ai-search",
        name: "Search",
        subtopics: [
          { id: "da-ai-search-1", name: "Informed search" },
          { id: "da-ai-search-2", name: "Uninformed search" },
          { id: "da-ai-search-3", name: "Adversarial search" },
        ],
      },
      {
        id: "da-ai-logic",
        name: "Logic",
        subtopics: [
          { id: "da-ai-logic-1", name: "Propositional logic" },
          { id: "da-ai-logic-2", name: "Predicate logic" },
        ],
      },
      {
        id: "da-ai-uncertainty",
        name: "Reasoning Under Uncertainty",
        subtopics: [
          { id: "da-ai-uncertainty-1", name: "Conditional independence representation" },
          { id: "da-ai-uncertainty-2", name: "Exact inference through variable elimination" },
          { id: "da-ai-uncertainty-3", name: "Approximate inference through sampling" },
        ],
      },
    ],
  },
  {
    id: "da-aptitude",
    name: "General Aptitude",
    topics: [
      { id: "da-ga-verbal", name: "Verbal Ability" },
      { id: "da-ga-quant", name: "Quantitative Aptitude" },
      { id: "da-ga-analytical", name: "Analytical Reasoning" },
      { id: "da-ga-spatial", name: "Spatial Reasoning" },
    ],
  },
];
