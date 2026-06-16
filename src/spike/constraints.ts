export type FinalAnswerValidation = {
  ok: boolean;
  issues: string[];
};

const forbiddenPatterns = [
  /toggl/i,
  /トグル/i,
  /タイマー/,
  /経過時間/,
  /elapsed/i,
  /timer/i,
];

export function validateFinalAnswer(answer: string): FinalAnswerValidation {
  const issues: string[] = [];
  const trimmed = answer.trim();

  if (trimmed.length === 0) {
    issues.push("answer is empty");
  }

  if (trimmed.length > 80) {
    issues.push("answer must be 80 characters or fewer");
  }

  if (!/[ぁ-んァ-ン一-龯]/.test(trimmed)) {
    issues.push("answer must be Japanese prose");
  }

  if (/[\n\r]/.test(trimmed)) {
    issues.push("answer must be a single line");
  }

  if (/(^|\s)(#{1,6}|[-*+]|\d+\.)\s|[`*_>\[\]]/.test(trimmed)) {
    issues.push("answer must not use Markdown");
  }

  for (const pattern of forbiddenPatterns) {
    if (pattern.test(trimmed)) {
      issues.push("answer mentions a forbidden timer/source detail");
      break;
    }
  }

  return {
    ok: issues.length === 0,
    issues,
  };
}
