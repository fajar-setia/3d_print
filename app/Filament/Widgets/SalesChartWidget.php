<?php

namespace App\Filament\Widgets;

use App\Services\SalesReportService;
use Filament\Widgets\ChartWidget;
use Filament\Widgets\Concerns\InteractsWithPageFilters;

class SalesChartWidget extends ChartWidget
{
    use InteractsWithPageFilters;

    protected ?string $heading = 'Grafik Penjualan Harian';

    protected static ?int $sort = 2;

    protected int|string|array $columnSpan = 'full';

    protected function getData(): array
    {
        $service = app(SalesReportService::class);
        $period = $this->pageFilters['period'] ?? 'bulan_ini';
        [$start, $end] = $service->resolvePeriod(
            $period,
            $this->pageFilters['start_date'] ?? null,
            $this->pageFilters['end_date'] ?? null,
        );

        $series = $service->getDailySalesSeries($start, $end);

        return [
            'datasets' => [
                [
                    'label' => 'Omzet (Rp)',
                    'data' => $series['totals'],
                    'borderColor' => '#f59e0b',
                    'backgroundColor' => 'rgba(245, 158, 11, 0.15)',
                    'fill' => true,
                    'tension' => 0.3,
                ],
            ],
            'labels' => $series['labels'],
        ];
    }

    protected function getType(): string
    {
        return 'line';
    }
}
