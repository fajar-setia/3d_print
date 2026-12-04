export type FilamentLine = {
  id: number;
  materialId: string;
  grams: string;
  pricePerKg: string;
};

export const costFields = [
  { key: "quantity", label: "Unit layak jual", step: "1" },
  { key: "minutes", label: "Waktu cetak (menit)", step: "0.01" },
  { key: "watts", label: "Daya rata-rata printer (W)", step: "0.01" },
  { key: "tariff", label: "Tarif listrik (Rp/kWh)", step: "1" },
  { key: "machineRate", label: "Biaya mesin (Rp/jam)", step: "1" },
  { key: "labor", label: "Tenaga kerja per batch (Rp)", step: "1" },
  { key: "packaging", label: "Kemasan per batch (Rp)", step: "1" },
  { key: "other", label: "Biaya lain per batch (Rp)", step: "1" },
] as const;

export type CostInputs = Record<(typeof costFields)[number]["key"], string>;

export const initialCosts: CostInputs = {
  quantity: "1", minutes: "", watts: "", tariff: "", machineRate: "", labor: "", packaging: "", other: "",
};

const wholeAmount = (value: number) => Number.isSafeInteger(value) && value >= 0;
const decimalAmount = (value: number) => Number.isFinite(value) && value >= 0;

export function calculateHpp(lines: FilamentLine[], inputs: CostInputs) {
  const quantity = Number(inputs.quantity);
  if (!wholeAmount(quantity) || quantity < 1) {
    return { error: "Jumlah unit layak jual harus berupa bilangan bulat lebih dari nol." } as const;
  }

  const { minutes, watts, tariff, machineRate, labor, packaging, other } = {
    minutes: Number(inputs.minutes),
    watts: Number(inputs.watts),
    tariff: Number(inputs.tariff),
    machineRate: Number(inputs.machineRate),
    labor: Number(inputs.labor),
    packaging: Number(inputs.packaging),
    other: Number(inputs.other),
  };

  let material = 0;
  for (const line of lines) {
    const grams = Number(line.grams);
    const pricePerKg = Number(line.pricePerKg);
    if (!decimalAmount(grams) || !wholeAmount(pricePerKg)) {
      return { error: "Periksa berat dan harga per kilogram setiap filament." } as const;
    }
    if (grams > 0 && line.pricePerKg === "") {
      return { error: "Isi harga per kilogram untuk filament yang digunakan." } as const;
    }
    material += (grams / 1000) * pricePerKg;
  }

  if (![minutes, watts].every(decimalAmount) || ![tariff, machineRate, labor, packaging, other].every(wholeAmount)) {
    return { error: "Masukkan nilai yang valid. Biaya harus dalam rupiah bulat." } as const;
  }

  const hours = minutes / 60;
  const breakdown = [
    ["Filament", Math.round(material)],
    ["Listrik", Math.round((watts / 1000) * hours * tariff)],
    ["Pemakaian mesin", Math.round(hours * machineRate)],
    ["Tenaga kerja", labor],
    ["Kemasan", packaging],
    ["Biaya lain", other],
  ] as const;
  const total = breakdown.reduce((sum, [, value]) => sum + value, 0);
  if (!wholeAmount(total)) return { error: "Total biaya melebihi batas perhitungan." } as const;

  return { breakdown, total, unitCost: Math.ceil(total / quantity) } as const;
}
