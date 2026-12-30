export const formatDate = (date: string): string => {
  const transactionDate = new Date(date);

  if (isNaN(transactionDate.getTime())) {
    return date;
  }

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (transactionDate.toDateString() === today.toDateString()) {
    return `Today, ${transactionDate.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }

  if (transactionDate.toDateString() === yesterday.toDateString()) {
    return `Yesterday, ${transactionDate.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }

  return transactionDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};