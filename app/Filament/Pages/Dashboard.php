<?php

namespace App\Filament\Pages;

use App\Filament\Widgets\LatestSalesWidget;
use App\Filament\Widgets\SalesChartWidget;
use App\Filament\Widgets\SalesStatsOverview;
use App\Filament\Widgets\TopProductsWidget;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Select;
use Filament\Pages\Dashboard as BaseDashboard;
use Filament\Pages\Dashboard\Concerns\HasFiltersForm;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;

class Dashboard extends BaseDashboard
{
    use HasFiltersForm;

    protected static ?string $title = 'Dashboard';

    public function filtersForm(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Filter Periode')
                    ->columns(3)
                    ->schema([
                        Select::make('period')
                            ->label('Periode')
                            ->options([
                                'hari_ini' => 'Hari Ini',
                                '7_hari' => '7 Hari Terakhir',
                                'bulan_ini' => 'Bulan Ini',
                                'rentang_khusus' => 'Rentang Tanggal Khusus',
                            ])
                            ->default('bulan_ini')
                            ->live(),
                        DatePicker::make('start_date')
                            ->label('Dari Tanggal')
                            ->default(today()->startOfMonth())
                            ->visible(fn (Get $get): bool => $get('period') === 'rentang_khusus'),
                        DatePicker::make('end_date')
                            ->label('Sampai Tanggal')
                            ->default(today())
                            ->visible(fn (Get $get): bool => $get('period') === 'rentang_khusus'),
                    ]),
            ]);
    }

    public function getWidgets(): array
    {
        return [
            SalesStatsOverview::class,
            SalesChartWidget::class,
            TopProductsWidget::class,
            LatestSalesWidget::class,
        ];
    }
}
