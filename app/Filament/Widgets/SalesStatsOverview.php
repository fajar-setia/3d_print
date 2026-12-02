<?php

namespace App\Filament\Widgets;

use App\Services\SalesReportService;
use Filament\Widgets\Concerns\InteractsWithPageFilters;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class SalesStatsOverview extends StatsOverviewWidget
{
    use InteractsWithPageFilters;

    protected static ?int $sort = 1;

    protected function getStats(): array
    {
        $service = app(SalesReportService::class);

        $todaySummary = $service->getSummary(today()->startOfDay(), today()->endOfDay());
        $monthSummary = $service->getSummary(today()->startOfMonth(), today()->endOfDay());

        $period = $this->pageFilters['period'] ?? 'bulan_ini';
        [$start, $end] = $service->resolvePeriod(
            $period,
            $this->pageFilters['start_date'] ?? null,
            $this->pageFilters['end_date'] ?? null,
        );
        $periodSummary = $service->getSummary($start, $end);

        return [
            Stat::make('Omzet Hari Ini', $this->formatIdr($todaySummary['omzet']))
                ->description("{$todaySummary['transaction_count']} transaksi aktif")
                ->color('success'),
            Stat::make('Omzet Bulan Berjalan', $this->formatIdr($monthSummary['omzet']))
                ->description("{$monthSummary['transaction_count']} transaksi bulan ini")
                ->color('primary'),
            Stat::make('Jumlah Transaksi (Periode)', (string) $periodSummary['transaction_count'])
                ->description('Omzet: ' . $this->formatIdr($periodSummary['omzet']))
                ->color('info'),
            Stat::make('Estimasi Laba Kotor (Periode)', $this->formatIdr($periodSummary['estimated_profit']))
                ->description('Biaya total: ' . $this->formatIdr($periodSummary['total_cost']))
                ->color($periodSummary['estimated_profit'] >= 0 ? 'success' : 'danger'),
            Stat::make('Pengeluaran Umum (Periode)', $this->formatIdr($periodSummary['general_expenses']))
                ->description('Biaya produksi item: ' . $this->formatIdr($periodSummary['production_cost']))
                ->color('warning'),
        ];
    }

    private function formatIdr(float $amount): string
    {
        return 'Rp ' . number_format($amount, 0, ',', '.');
    }
}
