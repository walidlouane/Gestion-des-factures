import { computeInvoiceTotals } from './utils/invoiceCalculations';

test('compute totals with basic HT + TVA', () => {
  const result = computeInvoiceTotals({
    method: 'HT_TVA',
    lines: [{ quantity: 2, unitPrice: 100, lineDiscount: 0 }]
  });

  expect(result.totalHt).toBe(200);
  expect(result.tva).toBe(40);
  expect(result.totalTtc).toBe(240);
});
