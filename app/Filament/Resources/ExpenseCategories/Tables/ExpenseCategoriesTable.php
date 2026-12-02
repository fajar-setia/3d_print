<?php

namespace App\Filament\Resources\ExpenseCategories\Tables;

use App\Models\ExpenseCategory;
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

class ExpenseCategoriesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('name')
                    ->label('Nama Kategori Biaya')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('expenses_count')
                    ->label('Jumlah Pengeluaran')
                    ->counts('expenses')
                    ->sortable(),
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
                DeleteAction::make()
                    ->label('Arsipkan')
                    ->hidden(fn (ExpenseCategory $record): bool => $record->trashed() || $record->expenses()->exists()),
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
