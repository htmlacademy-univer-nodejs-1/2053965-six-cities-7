export function getRandomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function getRandomFloat(min: number, max: number, decimal = 1): number {
  const value = Math.random() * (max - min) + min;
  return Number(value.toFixed(decimal));
}

export function getRandomItem<T>(items: readonly T[]): T {
  return items[getRandomNumber(0, items.length - 1)];
}

export function getRandomItems<T>(items: readonly T[], count = getRandomNumber(1, items.length)): T[] {
  if (!items.length) {
    throw new Error('В источнике тестовых данных найден пустой список');
  }

  const sample = new Array<T>(Math.max(0, Math.trunc(count) || 0));
  const sampleSize = Math.min(sample.length, items.length);
  const remainingIndices = new Map<number, number>();

  for (let i = 0; i < sampleSize; i++) {
    const lastIndex = items.length - i - 1;
    const selectedIndex = lastIndex === 0 ? 0 : getRandomNumber(0, lastIndex);
    sample[i] = items[remainingIndices.get(selectedIndex) ?? selectedIndex];

    // Replace the selected index with the last one in the remaining range.
    remainingIndices.set(selectedIndex, remainingIndices.get(lastIndex) ?? lastIndex);
  }

  for (let i = sampleSize; i < sample.length; i++) {
    sample[i] = sample[i % sampleSize];
  }

  return sample;
}

export function getRandomBoolean(): boolean {
  return Math.random() < 0.5;
}

export function getRandomDate(start: Date, end: Date): Date {
  const startTime = start.getTime();
  const endTime = end.getTime();
  return new Date(getRandomNumber(startTime, endTime));
}
