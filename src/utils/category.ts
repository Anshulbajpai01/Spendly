const EMOJIS: Record<string, string> = {
  Food: '🍔',
  Travel: '🚕',
  Shopping: '🛍️',
  Bills: '📄',
  Education: '📚',
  Health: '❤️',
  Salary: '💼',
  Tuition: '🎓',
  Gift: '🎁',
};

export const getCategoryEmoji = (category: string): string =>
  EMOJIS[category] ?? '💰';
