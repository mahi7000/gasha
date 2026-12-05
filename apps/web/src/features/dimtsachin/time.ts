/** Whole days until a deadline, or 0 once it has passed. */
export const daysLeft = (deadline: string, now = Date.now()) =>
  Math.max(0, Math.ceil((new Date(deadline).getTime() - now) / 86_400_000))
