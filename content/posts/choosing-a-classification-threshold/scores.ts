export const scores = {
  positive: [28, 44, 56, 65, 72, 84, 91, 96],
  negative: [5, 13, 22, 31, 38, 53, 63, 77],
};

export function evaluateThreshold(threshold: number) {
  const tp = scores.positive.filter((score) => score >= threshold).length;
  const fp = scores.negative.filter((score) => score >= threshold).length;
  return { tp, fp, tn: scores.negative.length - fp, fn: scores.positive.length - tp };
}

const percent = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 });

export function formatRate(numerator: number, denominator: number) {
  return denominator === 0 ? '—' : percent.format(numerator / denominator);
}
