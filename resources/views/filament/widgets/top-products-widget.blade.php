<x-filament-widgets::widget>
    <x-filament::section heading="Produk Terlaris">
        @if ($products->isEmpty())
            <p class="text-sm text-gray-500 dark:text-gray-400">
                Belum ada transaksi penjualan pada periode ini.
            </p>
        @else
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                    <thead>
                        <tr class="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
                            <th class="py-2 pr-4 font-medium">Produk</th>
                            <th class="py-2 px-4 font-medium text-right">Qty</th>
                            <th class="py-2 pl-4 font-medium text-right">Omzet</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                        @foreach ($products as $product)
                            <tr>
                                <td class="py-2 pr-4 font-medium">{{ $product->product_name }}</td>
                                <td class="py-2 px-4 text-right">{{ number_format((int) $product->total_qty, 0, ',', '.') }}</td>
                                <td class="py-2 pl-4 text-right">Rp {{ number_format((float) $product->total_omzet, 0, ',', '.') }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </x-filament::section>
</x-filament-widgets::widget>
