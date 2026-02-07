export function luhnCheck(digits: string): boolean {
  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

export function countDigits(s: string): number {
  return (s.match(/\d/g) || []).length;
}

export function stripNonDigits(s: string): string {
  return s.replace(/\D/g, '');
}
