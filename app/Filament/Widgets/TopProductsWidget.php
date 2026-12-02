<?php

namespace App\Filament\Widgets;

use App\Services\SalesReportService;
use Filament\Widgets\Concerns\InteractsWithPageFilters;
use Filament\Widgets\Widget;

class TopProductsWidget extends Widget
{
    use InteractsWithPageFilters;

    protected static ?int $sort = 3;

    protected string $view = 'filament.widgets.top-products-widget';

    protected function getViewData(): array
    {
        $service = app(SalesReportService::class);
        $period = $this->pageFilters['period'] ?? 'bulan_ini';
        [$start, $end] = $service->resolvePeriod(
            $period,
            $this->pageFilters['start_date'] ?? null,
            $this->pageFilters['end_date'] ?? null,
        );

        return [
            'products' => $service->getTopProducts($start, $end, 5),
        ];
    }
}
