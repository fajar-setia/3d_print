<x-filament-panels::page>
    @php
        $data = $this->getReportData();
        $summary = $data['summary'];
    @endphp

    {{ $this->form }}

    <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        <x-filament::section>
            <div class="text-sm text-gray-500 dark:text-gray-400">Total Omzet</div>
            <div class="mt-1 text-2xl font-bold text-primary-600 dark:text-primary-400">
                Rp {{ number_format($summary['omzet'], 0, ',', '.') }}
            </div>
            <div class="mt-1 text-xs text-gray-500">{{ $summary['transaction_count'] }} transaksi non-batal</div>
        </x-filament::section>

        <x-filament::section>
            <div class="text-sm text-gray-500 dark:text-gray-400">Biaya Produksi Item</div>
            <div class="mt-1 text-2xl font-bold">
                Rp {{ number_format($summary['production_cost'], 0, ',', '.') }}
            </div>
            <div class="mt-1 text-xs text-gray-500">Snapshot biaya item terjual</div>
        </x-filament::section>

        <x-filament::section>
            <div class="text-sm text-gray-500 dark:text-gray-400">Pengeluaran Umum</div>
            <div class="mt-1 text-2xl font-bold">
                Rp {{ number_format($summary['general_expenses'], 0, ',', '.') }}
            </div>
            <div class="mt-1 text-xs text-gray-500">Di luar biaya item produksi</div>
        </x-filament::section>

        <x-filament::section>
            <div class="text-sm text-gray-500 dark:text-gray-400">Total Biaya</div>
            <div class="mt-1 text-2xl font-bold">
                Rp {{ number_format($summary['total_cost'], 0, ',', '.') }}
            </div>
            <div class="mt-1 text-xs text-gray-500">Produksi + Pengeluaran Umum</div>
        </x-filament::section>

        <x-filament::section>
            <div class="text-sm text-gray-500 dark:text-gray-400">Estimasi Laba</div>
            <div class="mt-1 text-2xl font-bold {{ $summary['estimated_profit'] >= 0 ? 'text-success-600 dark:text-success-400' : 'text-danger-600 dark:text-danger-400' }}">
                Rp {{ number_format($summary['estimated_profit'], 0, ',', '.') }}
            </div>
            <div class="mt-1 text-xs text-gray-500">Omzet - Total Biaya</div>
        </x-filament::section>
    </div>

    <x-filament::section>
        <div class="text-xs text-gray-600 dark:text-gray-400">
            <strong>Rumus Perhitungan (Periode {{ $data['start']->format('d M Y') }} s/d {{ $data['end']->format('d M Y') }}):</strong>
            Omzet = jumlah total transaksi yang tidak dibatalkan (setelah diskon &amp; biaya tambahan).
            Estimasi Laba = Omzet - (Snapshot Biaya Produksi Item + Pengeluaran Umum yang tidak ditandai sebagai biaya item).
        </div>
    </x-filament::section>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <x-filament::section heading="Produk Terlaris">
            @if ($data['topProducts']->isEmpty())
                <p class="text-sm text-gray-500">Belum ada penjualan pada periode ini.</p>
            @else
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead>
                            <tr class="border-b border-gray-200 dark:border-gray-700 text-gray-500">
                                <th class="py-2 pr-3">Produk</th>
                                <th class="py-2 px-3 text-right">Qty</th>
                                <th class="py-2 px-3 text-right">Omzet</th>
                                <th class="py-2 pl-3 text-right">Est. Biaya</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                            @foreach ($data['topProducts'] as $item)
                                <tr>
                                    <td class="py-2 pr-3 font-medium">{{ $item->product_name }}</td>
                                    <td class="py-2 px-3 text-right">{{ number_format((int) $item->total_qty, 0, ',', '.') }}</td>
                                    <td class="py-2 px-3 text-right">Rp {{ number_format((float) $item->total_omzet, 0, ',', '.') }}</td>
                                    <td class="py-2 pl-3 text-right">Rp {{ number_format((float) $item->total_cost, 0, ',', '.') }}</td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            @endif
        </x-filament::section>

        <x-filament::section heading="Ringkasan Biaya per Kategori">
            @if ($data['expensesByCategory']->isEmpty())
                <p class="text-sm text-gray-500">Belum ada pengeluaran tercatat pada periode ini.</p>
            @else
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead>
                            <tr class="border-b border-gray-200 dark:border-gray-700 text-gray-500">
                                <th class="py-2 pr-3">Kategori</th>
                                <th class="py-2 px-3 text-right">Jumlah</th>
                                <th class="py-2 px-3 text-right">Total Dicatat</th>
                                <th class="py-2 pl-3 text-right">Masuk Laba</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                            @foreach ($data['expensesByCategory'] as $expense)
                                <tr>
                                    <td class="py-2 pr-3 font-medium">{{ $expense->category_name }}</td>
                                    <td class="py-2 px-3 text-right">{{ $expense->expense_count }}</td>
                                    <td class="py-2 px-3 text-right">Rp {{ number_format((float) $expense->total_amount, 0, ',', '.') }}</td>
                                    <td class="py-2 pl-3 text-right">Rp {{ number_format((float) $expense->general_amount, 0, ',', '.') }}</td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            @endif
        </x-filament::section>
    </div>
</x-filament-panels::page>
