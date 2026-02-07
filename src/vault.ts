import type { PIIType, VaultEntry } from './types.js';

export class Vault {
  private replacementToOriginal = new Map<string, VaultEntry>();
  private originalToReplacement = new Map<string, string>();
  private ttl?: number;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor(options?: { ttl?: number }) {
    this.ttl = options?.ttl;
  }

  store(original: string, replacement: string, type: PIIType): void {
    this.replacementToOriginal.set(replacement, { original, replacement, type });
    this.originalToReplacement.set(original, replacement);

    if (this.ttl && this.ttl > 0) {
      const timer = setTimeout(() => {
        this.replacementToOriginal.delete(replacement);
        this.originalToReplacement.delete(original);
      }, this.ttl);
      this.timers.push(timer);
    }
  }

  getReplacementFor(original: string): string | undefined {
    return this.originalToReplacement.get(original);
  }

  restore(text: string): string {
    let result = text;
    // Sort by replacement length descending to avoid partial matches
    const entries = [...this.replacementToOriginal.values()].sort(
      (a, b) => b.replacement.length - a.replacement.length,
    );
    for (const entry of entries) {
      while (result.includes(entry.replacement)) {
        result = result.replace(entry.replacement, entry.original);
      }
    }
    return result;
  }

  getMapping(): Map<string, VaultEntry> {
    return new Map(this.replacementToOriginal);
  }

  getEntries(): VaultEntry[] {
    return [...this.replacementToOriginal.values()];
  }

  clear(): void {
    this.replacementToOriginal.clear();
    this.originalToReplacement.clear();
    for (const timer of this.timers) clearTimeout(timer);
    this.timers = [];
  }

  export(): string {
    return JSON.stringify([...this.replacementToOriginal.entries()]);
  }

  import(data: string): void {
    const entries: [string, VaultEntry][] = JSON.parse(data);
    for (const [key, entry] of entries) {
      this.replacementToOriginal.set(key, entry);
      this.originalToReplacement.set(entry.original, entry.replacement);
    }
  }
}
