/**
 * Xerox & Document Print Engine — Dynamic Price Calculator
 */

export function calculateOrderPrice(settings, pricingConfig) {
  const {
    pageCount = 1,
    pageRange = 'all',
    colorMode = 'bw',          // 'bw' | 'color'
    paperSize = 'a4',          // 'a4' | 'a3' | 'a5'
    sides = 'single',          // 'single' | 'duplex'
    pagesPerSheet = 1,         // 1, 2, 4, 6, 9, 16
    copies = 1,                // >= 1
    paperType = 'standard75',  // 'standard75' | 'premium85' | 'bond100' | 'glossy180' | 'matte180'
    binding = 'none',          // 'none' | 'spiral' | 'thermal' | 'hardcover'
    lamination = 'none'        // 'none' | 'a4' | 'a3'
  } = settings;

  const pricing = pricingConfig || {
    bwPerA4Page: 2.0,
    colorPerA4Page: 10.0,
    bwPerA3Page: 6.0,
    colorPerA3Page: 25.0,
    bwPerA5Page: 1.5,
    colorPerA5Page: 7.0,
    duplexDiscountPercent: 10,
    paperTypePremiums: {
      standard75: 0,
      premium85: 1.0,
      bond100: 2.5,
      glossy180: 8.0,
      matte180: 8.0
    },
    binding: { none: 0, spiral: 40, thermal: 70, hardcover: 150 },
    lamination: { none: 0, a4: 25, a3: 50 }
  };

  // 1. Calculate active pages to print based on page range
  let effectivePages = Math.max(1, pageCount);
  if (pageRange && pageRange !== 'all') {
    const rangeClean = pageRange.trim();
    if (rangeClean.includes('-')) {
      const [start, end] = rangeClean.split('-').map(n => parseInt(n.trim(), 10));
      if (!isNaN(start) && !isNaN(end) && end >= start) {
        effectivePages = Math.min(pageCount, end) - Math.max(1, start) + 1;
      }
    } else {
      const parts = rangeClean.split(',').map(n => parseInt(n.trim(), 10)).filter(n => !isNaN(n));
      if (parts.length > 0) {
        effectivePages = parts.length;
      }
    }
  }

  // 2. Base per-page rate
  let perPageRate = 2.0;
  if (paperSize === 'a3') {
    perPageRate = colorMode === 'color' ? pricing.colorPerA3Page : pricing.bwPerA3Page;
  } else if (paperSize === 'a5') {
    perPageRate = colorMode === 'color' ? pricing.colorPerA5Page : pricing.bwPerA5Page;
  } else {
    // A4 (default)
    perPageRate = colorMode === 'color' ? pricing.colorPerA4Page : pricing.bwPerA4Page;
  }

  // 3. Sheet calculations
  const pps = Math.max(1, parseInt(pagesPerSheet, 10) || 1);
  const sheetsPerCopy = Math.ceil(effectivePages / pps);
  const physicalSheetsPerCopy = sides === 'duplex' ? Math.ceil(sheetsPerCopy / 2) : sheetsPerCopy;
  const totalPhysicalSheets = physicalSheetsPerCopy * Math.max(1, copies);

  // 4. Base printing charges
  let printSubtotal = effectivePages * perPageRate;
  if (sides === 'duplex' && pricing.duplexDiscountPercent) {
    printSubtotal *= (1 - pricing.duplexDiscountPercent / 100);
  }

  // 5. Paper premium
  const paperPremium = pricing.paperTypePremiums?.[paperType] || 0;
  const paperChargePerCopy = physicalSheetsPerCopy * paperPremium;

  // 6. Finishing additions
  const bindingUnitCost = pricing.binding?.[binding] || 0;
  const totalBindingCost = bindingUnitCost * Math.max(1, copies);

  const laminationUnitCost = pricing.lamination?.[lamination] || 0;
  const totalLaminationCost = laminationUnitCost * totalPhysicalSheets;

  // 7. Totals
  const printAndPaperPerCopy = printSubtotal + paperChargePerCopy;
  const totalPrintAndPaper = printAndPaperPerCopy * Math.max(1, copies);
  const grandTotal = Math.max(2.0, Math.round((totalPrintAndPaper + totalBindingCost + totalLaminationCost) * 10) / 10);

  return {
    effectivePages,
    sheetsPerCopy,
    physicalSheetsPerCopy,
    totalPhysicalSheets,
    perPageRate,
    printSubtotal: Math.round(printSubtotal * 10) / 10,
    paperChargePerCopy: Math.round(paperChargePerCopy * 10) / 10,
    totalBindingCost,
    totalLaminationCost,
    grandTotal: Math.round(grandTotal),
    grandTotalExact: grandTotal
  };
}
