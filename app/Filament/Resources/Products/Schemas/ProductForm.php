<?php

namespace App\Filament\Resources\Products\Schemas;

use App\Models\Material;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Illuminate\Database\Eloquent\Builder;

class ProductForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Informasi Produk')
                    ->columns(2)
                    ->schema([
                        Select::make('category_id')
                            ->label('Kategori')
                            ->relationship(
                                name: 'category',
                                titleAttribute: 'name',
                                modifyQueryUsing: fn (Builder $query) => $query->where('is_active', true),
                            )
                            ->searchable()
                            ->preload()
                            ->required(),
                        TextInput::make('sku')
                            ->label('SKU / Kode Produk')
                            ->maxLength(100)
                            ->unique(ignoreRecord: true),
                        TextInput::make('name')
                            ->label('Nama Produk')
                            ->required()
                            ->maxLength(255)
                            ->columnSpanFull(),
                        Textarea::make('description')
                            ->label('Deskripsi')
                            ->rows(3)
                            ->columnSpanFull(),
                        FileUpload::make('photo_path')
                            ->label('Foto Produk')
                            ->image()
                            ->disk('public')
                            ->directory('products')
                            ->maxSize(2048)
                            ->columnSpanFull(),
                    ]),

                Section::make('Harga & Estimasi Biaya Produksi')
                    ->columns(2)
                    ->schema([
                        TextInput::make('default_price')
                            ->label('Harga Jual Default')
                            ->numeric()
                            ->prefix('Rp')
                            ->minValue(0)
                            ->required(),
                        TextInput::make('default_production_cost')
                            ->label('Estimasi Biaya Produksi Default')
                            ->numeric()
                            ->prefix('Rp')
                            ->minValue(0)
                            ->helperText('Bisa diisi manual atau dihitung otomatis dari material & berat cetak.'),
                        Select::make('material_id')
                            ->label('Material Default (opsional)')
                            ->relationship(
                                name: 'material',
                                titleAttribute: 'name',
                                modifyQueryUsing: fn (Builder $query) => $query->where('is_active', true),
                            )
                            ->getOptionLabelFromRecordUsing(fn (Material $record): string => trim("{$record->name} {$record->brand} {$record->color}"))
                            ->searchable()
                            ->preload()
                            ->live()
                            ->afterStateUpdated(fn (Get $get, Set $set) => self::recalculateEstimatedCost($get, $set)),
                        TextInput::make('default_weight_grams')
                            ->label('Estimasi Berat Cetak (gram)')
                            ->numeric()
                            ->suffix('gram')
                            ->minValue(0)
                            ->live(onBlur: true)
                            ->afterStateUpdated(fn (Get $get, Set $set) => self::recalculateEstimatedCost($get, $set)),
                    ]),

                Section::make('Status & Catatan')
                    ->columns(2)
                    ->schema([
                        Toggle::make('is_active')
                            ->label('Produk Aktif')
                            ->helperText('Produk nonaktif tidak dapat dipilih pada transaksi baru, tetapi tetap tampil pada transaksi lama.')
                            ->default(true)
                            ->required(),
                        Textarea::make('notes')
                            ->label('Catatan')
                            ->rows(2)
                            ->columnSpanFull(),
                    ]),
            ]);
    }

    private static function recalculateEstimatedCost(Get $get, Set $set): void
    {
        $materialId = $get('material_id');
        $weight = (float) $get('default_weight_grams');

        if (! $materialId || $weight <= 0) {
            return;
        }

        $material = Material::find($materialId);
        if ($material) {
            $set('default_production_cost', $material->calculateCostForGrams($weight));
        }
    }
}
