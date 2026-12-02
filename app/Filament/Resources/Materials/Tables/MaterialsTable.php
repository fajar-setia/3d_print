<?php

namespace App\Filament\Resources\Materials\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\RestoreAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;

class MaterialsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('name')
                    ->label('Nama Material')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('brand')
                    ->label('Brand')
                    ->searchable()
                    ->placeholder('-'),
                TextColumn::make('color')
                    ->label('Warna')
                    ->searchable()
                    ->placeholder('-'),
                TextColumn::make('price_per_kg')
                    ->label('Harga / Kg')
                    ->money('IDR', locale: 'id')
                    ->sortable(),
                TextColumn::make('price_per_gram')
                    ->label('Harga / Gram')
                    ->money('IDR', locale: 'id')
                    ->sortable(),
                TextColumn::make('current_stock')
                    ->label('Stok Saat Ini')
                    ->numeric(decimalPlaces: 0)
                    ->suffix(' g')
                    ->placeholder('-'),
                IconColumn::make('is_active')
                    ->label('Aktif')
                    ->boolean()
                    ->sortable(),
            ])
            ->filters([
                TernaryFilter::make('is_active')
                    ->label('Status Aktif'),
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
