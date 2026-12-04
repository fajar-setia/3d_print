export type OnlinePriceInputs = {
  quantity: string;
  price: string;
  feePercent: string;
  fixedCosts: string;
};

export function calculateOnlinePrice(unitCost: number, inputs: OnlinePriceInputs) {
  const quantity = Number(inputs.quantity);
  const price = Number(inputs.price);
  const feePercent = inputs.feePercent.trim().replace(",", ".");
  const fixedCosts = Number(inputs.fixedCosts);

  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    return { error: "Jumlah unit per pesanan harus berupa bilangan bulat lebih dari nol." } as const;
  }
  if (![unitCost, price, fixedCosts].every((value) => Number.isSafeInteger(value) && value >= 0)) {
    return { error: "Harga dan biaya harus dalam rupiah bulat." } as const;
  }
  if (feePercent && (!/^\d+(?:\.\d{1,2})?$/.test(feePercent) || Number(feePercent) >= 100)) {
    return { error: "Potongan harus di bawah 100%, dengan maksimal dua angka desimal." } as const;
  }

  const scale = BigInt(10_000);
  const feeRate = BigInt(Math.round(Number(feePercent) * 100));
  const items = BigInt(quantity);
  const revenue = BigInt(price) * items;
  const productionCost = BigInt(unitCost) * items;
  const fixed = BigInt(fixedCosts);

  // Round the estimated fee up. The minimum price covers the same fee rule.
  const fee = (revenue * feeRate + scale - BigInt(1)) / scale;
  const divisor = (scale - feeRate) * items;
  const minimumUnitPrice = ((productionCost + fixed) * scale + divisor - BigInt(1)) / divisor;
  const net = revenue - fee - fixed;
  const profit = net - productionCost;
  const limit = BigInt(Number.MAX_SAFE_INTEGER);

  if ([revenue, productionCost, minimumUnitPrice, profit].some((value) => value > limit || value < -limit)) {
    return { error: "Nominal melebihi batas perhitungan." } as const;
  }

  return {
    minimumUnitPrice: Number(minimumUnitPrice),
    estimate: inputs.price.trim() === "" ? null : {
      fee: Number(fee),
      net: Number(net),
      productionCost: Number(productionCost),
      profit: Number(profit),
    },
  } as const;
}
