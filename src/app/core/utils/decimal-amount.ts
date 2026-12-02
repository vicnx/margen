export function sumDecimalAmounts(amounts: readonly number[]): number {
  let total = 0n;
  let exponent = 0;

  for (const amount of amounts) {
    const decimal = getDecimalParts(amount);
    const commonExponent = Math.min(exponent, decimal.exponent);
    total =
      scaleCoefficient(total, exponent, commonExponent) +
      scaleCoefficient(decimal.coefficient, decimal.exponent, commonExponent);
    exponent = commonExponent;
  }

  return Number(`${total}e${exponent}`);
}

export function isAtLeastFraction(
  amount: number,
  limit: number,
  numerator: bigint,
  denominator: bigint,
): boolean {
  const consumed = getDecimalParts(amount);
  const maximum = getDecimalParts(limit);
  const exponent = Math.min(consumed.exponent, maximum.exponent);

  return (
    scaleCoefficient(consumed.coefficient, consumed.exponent, exponent) * denominator >=
    scaleCoefficient(maximum.coefficient, maximum.exponent, exponent) * numerator
  );
}

// Valor decimal = coeficiente × 10 elevado al exponente. Admite también notación científica.
function getDecimalParts(amount: number) {
  const [mantissa, power = '0'] = amount.toString().split('e');
  const [whole, fraction = ''] = mantissa.split('.');
  return { coefficient: BigInt(whole + fraction), exponent: Number(power) - fraction.length };
}

function scaleCoefficient(coefficient: bigint, exponent: number, targetExponent: number): bigint {
  return coefficient * 10n ** BigInt(exponent - targetExponent);
}
