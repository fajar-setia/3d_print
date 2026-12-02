<?php

namespace App\Filament\Widgets;

use App\Models\Sale;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;

class LatestSalesWidget extends TableWidget
{
    protected static ?string $heading = 'Transaksi Terbaru';

    protected static ?int $sort = 4;

    public function table(Table $table): Table
    {
        return $table
            ->query(
                Sale::query()->latest('transaction_date')->latest('id')->limit(5)
            )
            ->paginated(false)
            ->columns([
                TextColumn::make('transaction_number')
                    ->label('No. Transaksi'),
                TextColumn::make('transaction_date')
                    ->label('Tanggal')
                    ->date('d M Y'),
                TextColumn::make('customer_name')
                    ->label('Pelanggan')
                    ->placeholder('-'),
                TextColumn::make('total')
                    ->label('Total')
                    ->money('IDR', locale: 'id'),
                TextColumn::make('order_status')
                    ->label('Status')
                    ->formatStateUsing(fn (string $state): string => Sale::ORDER_STATUSES[$state] ?? $state)
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'selesai' => 'success',
                        'diproses' => 'warning',
                        'dibatalkan' => 'danger',
                        default => 'info',
                    }),
            ]);
    }
}
