<?php

namespace App\Services;

use App\Models\Expense;
use App\Models\Sale;
use App\Models\SaleItem;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SalesReportService
{
    /**
     * Resolve start and end dates from a period preset.
     *
     * @return array{0: Carbon, 1: Carbon}
     */
    public function resolvePeriod(string $preset, ?string $customStart = null, ?string $customEnd = null): array
    {
        return match ($preset) {
            'hari_ini' => [today()->startOfDay(), today()->endOfDay()],
            '7_hari' => [today()->subDays(6)->startOfDay(), today()->endOfDay()],
            'rentang_khusus' => [
                $customStart ? Carbon::parse($customStart)->startOfDay() : today()->startOfMonth(),
                $customEnd ? Carbon::parse($customEnd)->endOfDay() : today()->endOfDay(),
            ],
            default => [today()->startOfMonth(), today()->endOfDay()],
        };
    }

    /**
     * @return array{
     *     omzet: float,
     *     transaction_count: int,
     *     production_cost: float,
     *     general_expenses: float,
     *     total_cost: float,
     *     estimated_profit: float
     * }
     */
    public function getSummary(Carbon $start, Carbon $end, ?string $orderStatus = null): array
    {
        $salesQuery = $this->baseSalesQuery($start, $end, $orderStatus);

        $omzet = (float) (clone $salesQuery)->sum('total');
        $transactionCount = (int) (clone $salesQuery)->count();

        $saleIds = (clone $salesQuery)->pluck('id');

        $productionCost = $saleIds->isNotEmpty()
            ? (float) SaleItem::query()->whereIn('sale_id', $saleIds)->sum('total_cost')
            : 0.0;

        $generalExpenses = (float) Expense::query()
            ->whereDate('expense_date', '>=', $start->toDateString())
            ->whereDate('expense_date', '<=', $end->toDateString())
            ->where('is_included_in_production_cost', false)
            ->sum('amount');

        $totalCost = $productionCost + $generalExpenses;
        $estimatedProfit = $omzet - $totalCost;

        return [
            'omzet' => $omzet,
            'transaction_count' => $transactionCount,
            'production_cost' => $productionCost,
            'general_expenses' => $generalExpenses,
            'total_cost' => $totalCost,
            'estimated_profit' => $estimatedProfit,
        ];
    }

    /**
     * @return array{labels: array<int, string>, totals: array<int, float>}
     */
    public function getDailySalesSeries(Carbon $start, Carbon $end, ?string $orderStatus = null): array
    {
        $rows = $this->baseSalesQuery($start, $end, $orderStatus)
            ->selectRaw('DATE(transaction_date) as date_key, SUM(total) as total_omzet')
            ->groupBy('date_key')
            ->pluck('total_omzet', 'date_key');

        $labels = [];
        $totals = [];

        foreach (CarbonPeriod::create($start->copy()->startOfDay(), $end->copy()->startOfDay()) as $date) {
            $key = $date->toDateString();
            $labels[] = $date->format('d M');
            $totals[] = (float) ($rows[$key] ?? 0);
        }

        return [
            'labels' => $labels,
            'totals' => $totals,
        ];
    }

    public function getTopProducts(Carbon $start, Carbon $end, int $limit = 5, ?string $orderStatus = null): Collection
    {
        $saleIds = $this->baseSalesQuery($start, $end, $orderStatus)->pluck('id');

        if ($saleIds->isEmpty()) {
            return collect();
        }

        return SaleItem::query()
            ->whereIn('sale_id', $saleIds)
            ->select([
                'product_name',
                DB::raw('SUM(quantity) as total_qty'),
                DB::raw('SUM(subtotal) as total_omzet'),
                DB::raw('SUM(total_cost) as total_cost'),
            ])
            ->groupBy('product_name')
            ->orderByDesc('total_qty')
            ->limit($limit)
            ->get();
    }

    public function getExpensesByCategory(Carbon $start, Carbon $end): Collection
    {
        return Expense::query()
            ->join('expense_categories', 'expenses.expense_category_id', '=', 'expense_categories.id')
            ->whereNull('expenses.deleted_at')
            ->whereDate('expenses.expense_date', '>=', $start->toDateString())
            ->whereDate('expenses.expense_date', '<=', $end->toDateString())
            ->select([
                'expense_categories.name as category_name',
                DB::raw('COUNT(expenses.id) as expense_count'),
                DB::raw('SUM(expenses.amount) as total_amount'),
                DB::raw('SUM(CASE WHEN expenses.is_included_in_production_cost = 0 THEN expenses.amount ELSE 0 END) as general_amount'),
            ])
            ->groupBy('expense_categories.name')
            ->orderByDesc('total_amount')
            ->get();
    }

    public function exportSalesCsv(Carbon $start, Carbon $end, ?string $orderStatus = null): StreamedResponse
    {
        $sales = $this->baseSalesQuery($start, $end, $orderStatus)
            ->with('items')
            ->orderBy('transaction_date')
            ->orderBy('id')
            ->get();

        $filename = sprintf('laporan-penjualan-%s-sd-%s.csv', $start->format('Ymd'), $end->format('Ymd'));

        return response()->streamDownload(function () use ($sales): void {
            $handle = fopen('php://output', 'w');
            // UTF-8 BOM so Excel opens Indonesian characters cleanly
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'No. Transaksi',
                'Tanggal',
                'Pelanggan',
                'Item Produk',
                'Subtotal',
                'Diskon',
                'Biaya Tambahan',
                'Total Omzet',
                'Est. Biaya Produksi',
                'Metode Pembayaran',
                'Status Pembayaran',
                'Status Pesanan',
            ]);

            foreach ($sales as $sale) {
                $itemSummary = $sale->items
                    ->map(fn (SaleItem $item): string => "{$item->product_name} x{$item->quantity}")
                    ->implode('; ');
                $productionCost = (float) $sale->items->sum('total_cost');

                fputcsv($handle, [
                    $sale->transaction_number,
                    $sale->transaction_date?->format('Y-m-d'),
                    $sale->customer_name ?? '-',
                    $itemSummary,
                    number_format((float) $sale->subtotal, 2, '.', ''),
                    number_format((float) $sale->discount, 2, '.', ''),
                    number_format((float) $sale->additional_cost, 2, '.', ''),
                    number_format((float) $sale->total, 2, '.', ''),
                    number_format($productionCost, 2, '.', ''),
                    Sale::PAYMENT_METHODS[$sale->payment_method] ?? $sale->payment_method,
                    Sale::PAYMENT_STATUSES[$sale->payment_status] ?? $sale->payment_status,
                    Sale::ORDER_STATUSES[$sale->order_status] ?? $sale->order_status,
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    private function baseSalesQuery(Carbon $start, Carbon $end, ?string $orderStatus = null): Builder
    {
        return Sale::query()
            ->notCancelled()
            ->whereDate('transaction_date', '>=', $start->toDateString())
            ->whereDate('transaction_date', '<=', $end->toDateString())
            ->when(
                $orderStatus && $orderStatus !== 'semua' && $orderStatus !== 'dibatalkan',
                fn (Builder $q) => $q->where('order_status', $orderStatus)
            );
    }
}
