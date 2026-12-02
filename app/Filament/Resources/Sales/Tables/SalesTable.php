<?php

namespace App\Filament\Resources\Sales\Tables;

use App\Models\Sale;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\RestoreAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Forms\Components\DatePicker;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class SalesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('transaction_date', 'desc')
            ->columns([
                TextColumn::make('transaction_number')
                    ->label('No. Transaksi')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('transaction_date')
                    ->label('Tanggal')
                    ->date('d M Y')
                    ->sortable(),
                TextColumn::make('customer_name')
                    ->label('Pelanggan')
                    ->searchable()
                    ->placeholder('-'),
                TextColumn::make('total')
                    ->label('Total')
                    ->money('IDR', locale: 'id')
                    ->sortable(),
                TextColumn::make('payment_method')
                    ->label('Metode')
                    ->formatStateUsing(fn (string $state): string => Sale::PAYMENT_METHODS[$state] ?? $state)
                    ->badge()
                    ->color('gray'),
                TextColumn::make('payment_status')
                    ->label('Pembayaran')
                    ->formatStateUsing(fn (string $state): string => Sale::PAYMENT_STATUSES[$state] ?? $state)
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'lunas' => 'success',
                        'sebagian' => 'warning',
                        default => 'danger',
                    }),
                TextColumn::make('order_status')
                    ->label('Status Pesanan')
                    ->formatStateUsing(fn (string $state): string => Sale::ORDER_STATUSES[$state] ?? $state)
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'selesai' => 'success',
                        'diproses' => 'warning',
                        'dibatalkan' => 'danger',
                        default => 'info',
                    }),
            ])
            ->filters([
                SelectFilter::make('order_status')
                    ->label('Status Pesanan')
                    ->options(Sale::ORDER_STATUSES),
                SelectFilter::make('payment_status')
                    ->label('Status Pembayaran')
                    ->options(Sale::PAYMENT_STATUSES),
                SelectFilter::make('payment_method')
                    ->label('Metode Pembayaran')
                    ->options(Sale::PAYMENT_METHODS),
                Filter::make('tanggal')
                    ->form([
                        DatePicker::make('dari_tanggal')->label('Dari Tanggal'),
                        DatePicker::make('sampai_tanggal')->label('Sampai Tanggal'),
                    ])
                    ->query(function (Builder $query, array $data): Builder {
                        return $query
                            ->when($data['dari_tanggal'] ?? null, fn (Builder $q, $date) => $q->whereDate('transaction_date', '>=', $date))
                            ->when($data['sampai_tanggal'] ?? null, fn (Builder $q, $date) => $q->whereDate('transaction_date', '<=', $date));
                    }),
                TrashedFilter::make()
                    ->label('Arsip'),
            ])
            ->recordActions([
                EditAction::make(),
                DeleteAction::make()->label('Arsipkan'),
                RestoreAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make()->label('Arsipkan Terpilih'),
                    RestoreBulkAction::make(),
                ]),
            ]);
    }
}
