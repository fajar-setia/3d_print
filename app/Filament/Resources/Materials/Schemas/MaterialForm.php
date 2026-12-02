<?php

namespace App\Filament\Resources\Materials\Schemas;

use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;

class MaterialForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('name')
                    ->label('Nama Material')
                    ->placeholder('contoh: PLA+, PETG, ABS, Resin')
                    ->required()
                    ->maxLength(255),
                TextInput::make('brand')
                    ->label('Jenis / Brand')
                    ->placeholder('contoh: eSUN, Sunlu, Bambu Lab')
                    ->maxLength(255),
                TextInput::make('color')
                    ->label('Warna')
                    ->maxLength(100),
                TextInput::make('unit')
                    ->label('Satuan Dasar')
                    ->default('gram')
                    ->required()
                    ->maxLength(50),
                TextInput::make('price_per_kg')
                    ->label('Harga Beli per Kg')
                    ->numeric()
                    ->prefix('Rp')
                    ->minValue(0)
                    ->default(0)
                    ->live(onBlur: true)
                    ->afterStateUpdated(function (?string $state, Set $set): void {
                        $perKg = max(0, (float) $state);
                        $set('price_per_gram', round($perKg / 1000, 4));
                    })
                    ->required(),
                TextInput::make('price_per_gram')
                    ->label('Harga per Gram')
                    ->numeric()
                    ->prefix('Rp')
                    ->minValue(0)
                    ->default(0)
                    ->live(onBlur: true)
                    ->afterStateUpdated(function (?string $state, Set $set): void {
                        $perGram = max(0, (float) $state);
                        $set('price_per_kg', round($perGram * 1000, 2));
                    })
                    ->required(),
                TextInput::make('initial_stock')
                    ->label('Stok Awal (gram, opsional)')
                    ->numeric()
                    ->minValue(0)
                    ->suffix('g'),
                TextInput::make('current_stock')
                    ->label('Stok Saat Ini (gram, opsional)')
                    ->numeric()
                    ->minValue(0)
                    ->suffix('g'),
                Toggle::make('is_active')
                    ->label('Aktif')
                    ->default(true)
                    ->required(),
                Textarea::make('notes')
                    ->label('Catatan')
                    ->rows(3)
                    ->columnSpanFull(),
            ]);
    }
}
