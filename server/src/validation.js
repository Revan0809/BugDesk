export const STATUSES = ['Open', 'In Progress', 'Resolved'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export function validateIssue(body) {
  const errors = {};
  const source = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const value = {};
  for (const [field, min, max] of [['title', 3, 100], ['description', 5, 1000]]) {
    const input = typeof source[field] === 'string' ? source[field].trim() : '';
    if (input.length < min || input.length > max) errors[field] = `Must be ${min}–${max} characters.`;
    else value[field] = input;
  }
  for (const [field, allowed, fallback] of [['priority', PRIORITIES, 'Medium'], ['status', STATUSES, 'Open']]) {
    const input = source[field] === undefined ? fallback : source[field];
    if (!allowed.includes(input)) errors[field] = 'Choose a valid option.';
    else value[field] = input;
  }
  return { value, errors, valid: Object.keys(errors).length === 0 };
}
