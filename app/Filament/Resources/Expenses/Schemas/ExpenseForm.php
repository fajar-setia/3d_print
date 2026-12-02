<?php

namespace App\Filament\Resources\Expenses\Schemas;

use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Schema;
use Illuminate\Database\Eloquent\Builder;

class ExpenseForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                DatePicker::make('expense_date')
                    ->label('Tanggal Pengeluaran')
                    ->default(today())
                    ->required(),
                Select::make('expense_category_id')
                    ->label('Kategori Biaya')
                    ->relationship(
                        name: 'expenseCategory',
                        titleAttribute: 'name',
                        modifyQueryUsing: fn (Builder $query) => $query->where('is_active', true),
                    )
                    ->searchable()
                    ->preload()
                    ->required(),
                TextInput::make('description')
                    ->label('Deskripsi')
                    ->required()
                    ->maxLength(255),
                TextInput::make('amount')
                    ->label('Nominal')
                    ->numeric()
                    ->prefix('Rp')
                    ->minValue(0)
                    ->required(),
                Select::make('sale_id')
                    ->label('Relasi Transaksi Penjualan (opsional)')
                    ->relationship('sale', 'transaction_number')
                    ->searchable()
                    ->preload(),
                Select::make('product_id')
                    ->label('Relasi Produk (opsional)')
                    ->relationship('product', 'name')
                    ->searchable()
                    ->preload(),
                Toggle::make('is_included_in_production_cost')
                    ->label('Sudah termasuk biaya produksi item')
                    ->helperText('Aktifkan jika biaya ini sudah dihitung di biaya produksi item transaksi, agar tidak terhitung dua kali di laba.')
                    ->default(false)
                    ->columnSpanFull(),
                FileUpload::make('receipt_path')
                    ->label('Bukti / Foto Nota (opsional)')
                    ->image()
                    ->disk('public')
                    ->directory('receipts')
                    ->maxSize(2048)
                    ->columnSpanFull(),
                Textarea::make('notes')
                    ->label('Catatan')
                    ->rows(2)
                    ->columnSpanFull(),
            ]);
    }
}
