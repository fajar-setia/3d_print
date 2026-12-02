<?php

namespace App\Filament\Pages;

use App\Models\Sale;
use App\Services\SalesReportService;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Concerns\InteractsWithForms;
use Filament\Forms\Contracts\HasForms;
use Filament\Pages\Page;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Symfony\Component\HttpFoundation\StreamedResponse;
use UnitEnum;

class ReportsPage extends Page implements HasForms
{
    use InteractsWithForms;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedChartBar;

    protected static string|UnitEnum|null $navigationGroup = 'Laporan & Pengaturan';

    protected static ?string $navigationLabel = 'Laporan Penjualan & Laba';

    protected static ?string $title = 'Laporan Penjualan & Estimasi Laba';

    protected static ?int $navigationSort = 1;

    protected string $view = 'filament.pages.reports-page';

    public string $period = 'bulan_ini';

    public ?string $start_date = null;

    public ?string $end_date = null;

    public string $order_status = 'semua';

    public function mount(): void
    {
        $this->start_date = today()->startOfMonth()->toDateString();
        $this->end_date = today()->toDateString();
        $this->form->fill([
            'period' => $this->period,
            'start_date' => $this->start_date,
            'end_date' => $this->end_date,
            'order_status' => $this->order_status,
        ]);
    }

    public function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Filter Laporan')
                    ->columns(4)
                    ->schema([
                        Select::make('period')
                            ->label('Periode')
                            ->options([
                                'hari_ini' => 'Harian (Hari Ini)',
                                '7_hari' => 'Mingguan (7 Hari Terakhir)',
                                'bulan_ini' => 'Bulanan (Bulan Ini)',
                                'rentang_khusus' => 'Rentang Tanggal Khusus',
                            ])
                            ->live()
                            ->required(),
                        DatePicker::make('start_date')
                            ->label('Dari Tanggal')
                            ->visible(fn (Get $get): bool => $get('period') === 'rentang_khusus')
                            ->live(),
                        DatePicker::make('end_date')
                            ->label('Sampai Tanggal')
                            ->visible(fn (Get $get): bool => $get('period') === 'rentang_khusus')
                            ->live(),
                        Select::make('order_status')
                            ->label('Status Pesanan')
                            ->options([
                                'semua' => 'Semua Status Aktif (Non-Batal)',
                                'baru' => Sale::ORDER_STATUSES['baru'],
                                'diproses' => Sale::ORDER_STATUSES['diproses'],
                                'selesai' => Sale::ORDER_STATUSES['selesai'],
                            ])
                            ->live(),
                    ]),
            ]);
    }

    protected function getHeaderActions(): array
    {
        return [
            Action::make('exportCsv')
                ->label('Ekspor CSV')
                ->icon(Heroicon::OutlinedArrowDownTray)
                ->color('primary')
                ->action(fn (): StreamedResponse => $this->exportCsv()),
        ];
    }

    public function exportCsv(): StreamedResponse
    {
        $service = app(SalesReportService::class);
        [$start, $end] = $service->resolvePeriod($this->period, $this->start_date, $this->end_date);

        return $service->exportSalesCsv($start, $end, $this->order_status);
    }

    public function getReportData(): array
    {
        $service = app(SalesReportService::class);
        [$start, $end] = $service->resolvePeriod($this->period, $this->start_date, $this->end_date);

        return [
            'start' => $start,
            'end' => $end,
            'summary' => $service->getSummary($start, $end, $this->order_status),
            'topProducts' => $service->getTopProducts($start, $end, 10, $this->order_status),
            'expensesByCategory' => $service->getExpensesByCategory($start, $end),
        ];
    }
}
