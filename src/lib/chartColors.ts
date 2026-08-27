// Categorical slots follow the validated adjacency-safe order (blue, orange,
// aqua, yellow, magenta) — see the dataviz skill's palette reference. Consumed
// as CSS custom properties so charts stay in sync with the light/dark theme.
export const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const;

export const STATUS_COLORS = {
  completed: "var(--status-good)",
  notStarted: "var(--muted-foreground)",
} as const;

export const GRID_COLOR = "var(--border)";
export const AXIS_COLOR = "var(--muted-foreground)";

export const TOOLTIP_STYLE = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  fontSize: 12,
  color: "var(--card-foreground)",
};

// Fixed per-user color assignment for the friends comparison views —
// identity must stay stable regardless of sort order or filters applied.
export const USER_COLORS: Record<string, string> = {
  venky: "var(--chart-1)",
  shankar: "var(--chart-2)",
  ramu: "var(--chart-4)",
};
