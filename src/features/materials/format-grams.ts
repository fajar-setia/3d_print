const format = new Intl.NumberFormat("id-ID");

export const formatGrams = (grams: number) => `${format.format(grams)} g`;
