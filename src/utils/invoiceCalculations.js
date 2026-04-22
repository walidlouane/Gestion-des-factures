export const CATEGORY_TAX_RATES = {
  Informatique: 0.2,
  Services: 0.1,
  Formation: 0
};

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const computeInvoiceTotals = ({ lines = [], method = 'HT_TVA', globalDiscount = 0, categoriesById = {} }) => {
  const mappedLines = lines.map((line) => {
    const quantity = toNumber(line.quantity);
    const unitPrice = toNumber(line.unitPrice);
    const lineDiscountRate = toNumber(line.lineDiscount) / 100;
    const categoryName = categoriesById[line.categoryId] || line.categoryName || '';
    const categoryTaxRate = CATEGORY_TAX_RATES[categoryName] ?? 0.2;

    const subTotal = quantity * unitPrice;
    const discountAmount = method === 'LINE_DISCOUNT' ? subTotal * lineDiscountRate : 0;
    const netLine = subTotal - discountAmount;
    const taxAmount = method === 'CATEGORY_TAX' ? netLine * categoryTaxRate : 0;

    return {
      ...line,
      quantity,
      unitPrice,
      subTotal,
      discountAmount,
      netLine,
      taxAmount,
      totalLine: method === 'CATEGORY_TAX' ? netLine + taxAmount : netLine,
      categoryTaxRate
    };
  });

  const totalHtRaw = mappedLines.reduce((sum, item) => sum + item.netLine, 0);
  const globalDiscountAmount = method === 'GLOBAL_DISCOUNT' ? totalHtRaw * (toNumber(globalDiscount) / 100) : 0;
  const totalHt = totalHtRaw - globalDiscountAmount;

  const tva = method === 'CATEGORY_TAX'
    ? mappedLines.reduce((sum, item) => sum + item.taxAmount, 0)
    : totalHt * 0.2;

  const totalTtc = totalHt + tva;

  return {
    lines: mappedLines,
    totalHt,
    tva,
    totalTtc,
    globalDiscountAmount
  };
};
