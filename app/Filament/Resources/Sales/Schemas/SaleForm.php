<?php

namespace App\Filament\Resources\Sales\Schemas;

use App\Models\Product;
use App\Models\Sale;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Hidden;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;

class SaleForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Informasi Transaksi')
                    ->columns(2)
                    ->schema([
                        TextInput::make('transaction_number')
                            ->label('Nomor Transaksi')
                            ->default(fn (): string => Sale::generateTransactionNumber())
                            ->required()
                            ->unique(ignoreRecord: true)
                            ->maxLength(100),
                        DatePicker::make('transaction_date')
                            ->label('Tanggal Transaksi')
                            ->default(today())
                            ->required(),
                        TextInput::make('customer_name')
                            ->label('Nama Pelanggan (opsional)')
                            ->maxLength(255),
                        TextInput::make('customer_contact')
                            ->label('Kontak / WhatsApp (opsional)')
                            ->maxLength(100),
                    ]),

                Section::make('Daftar Item Produk')
                    ->schema([
                        Repeater::make('items')
                            ->label('Item Penjualan')
                            ->relationship('items')
                            ->minItems(1)
                            ->defaultItems(1)
                            ->columns(4)
                            ->live()
                            ->afterStateUpdated(fn (Get $get, Set $set) => self::recalculateSaleTotals($get, $set))
                            ->schema([
                                Select::make('product_id')
                                    ->label('Produk')
                                    ->options(function (Get $get): array {
                                        $currentProductId = $get('product_id');

                                        return Product::query()
                                            ->where('is_active', true)
                                            ->when($currentProductId, fn ($q) => $q->orWhere('id', $currentProductId))
                                            ->orderBy('name')
                                            ->get()
                                            ->mapWithKeys(fn (Product $p): array => [
                                                $p->id => $p->sku ? "{$p->name} ({$p->sku})" : $p->name,
                                            ])
                                            ->all();
                                    })
                                    ->searchable()
                                    ->required()
                                    ->columnSpan(2)
                                    ->live()
                                    ->afterStateUpdated(function (?string $state, Get $get, Set $set): void {
                                        if (! $state) {
                                            return;
                                        }

                                        $product = Product::with('material')->find($state);
                                        if (! $product) {
                                            return;
                                        }

                                        $qty = max(1, (int) ($get('quantity') ?: 1));
                                        $unitPrice = (float) $product->default_price;
                                        $unitCost = $product->getEstimatedUnitCost();

                                        $set('product_name', $product->name);
                                        $set('product_sku', $product->sku);
                                        $set('material_id', $product->material_id);
                                        $set('weight_grams', $product->default_weight_grams);
                                        $set('unit_price', $unitPrice);
                                        $set('unit_cost', $unitCost);
                                        $set('subtotal', round($qty * $unitPrice, 2));
                                        $set('total_cost', round($qty * $unitCost, 2));
                                    }),
                                TextInput::make('quantity')
                                    ->label('Kuantitas')
                                    ->numeric()
                                    ->integer()
                                    ->minValue(1)
                                    ->default(1)
                                    ->required()
                                    ->live(onBlur: true)
                                    ->afterStateUpdated(fn (Get $get, Set $set) => self::recalculateItemRow($get, $set)),
                                TextInput::make('unit_price')
                                    ->label('Harga Jual / Unit')
                                    ->numeric()
                                    ->prefix('Rp')
                                    ->minValue(0)
                                    ->default(0)
                                    ->required()
                                    ->live(onBlur: true)
                                    ->afterStateUpdated(fn (Get $get, Set $set) => self::recalculateItemRow($get, $set)),
                                TextInput::make('unit_cost')
                                    ->label('Est. Biaya / Unit')
                                    ->numeric()
                                    ->prefix('Rp')
                                    ->minValue(0)
                                    ->default(0)
                                    ->live(onBlur: true)
                                    ->afterStateUpdated(fn (Get $get, Set $set) => self::recalculateItemRow($get, $set)),
                                TextInput::make('subtotal')
                                    ->label('Subtotal Item')
                                    ->numeric()
                                    ->prefix('Rp')
                                    ->readOnly()
                                    ->dehydrated(),
                                TextInput::make('notes')
                                    ->label('Catatan Item')
                                    ->maxLength(255)
                                    ->columnSpan(2),
                                Hidden::make('product_name'),
                                Hidden::make('product_sku'),
                                Hidden::make('material_id'),
                                Hidden::make('weight_grams'),
                                Hidden::make('total_cost')->default(0),
                            ]),
                    ]),

                Section::make('Ringkasan & Pembayaran')
                    ->columns(2)
                    ->schema([
                        TextInput::make('subtotal')
                            ->label('Subtotal')
                            ->numeric()
                            ->prefix('Rp')
                            ->default(0)
                            ->readOnly()
                            ->dehydrated(),
                        TextInput::make('discount')
                            ->label('Diskon')
                            ->numeric()
                            ->prefix('Rp')
                            ->minValue(0)
                            ->default(0)
                            ->live(onBlur: true)
                            ->afterStateUpdated(fn (Get $get, Set $set) => self::recalculateSaleTotals($get, $set)),
                        TextInput::make('additional_cost')
                            ->label('Biaya Tambahan')
                            ->numeric()
                            ->prefix('Rp')
                            ->minValue(0)
                            ->default(0)
                            ->live(onBlur: true)
                            ->afterStateUpdated(fn (Get $get, Set $set) => self::recalculateSaleTotals($get, $set)),
                        TextInput::make('total')
                            ->label('Total Transaksi')
                            ->numeric()
                            ->prefix('Rp')
                            ->default(0)
                            ->readOnly()
                            ->dehydrated(),
                        Select::make('payment_method')
                            ->label('Metode Pembayaran')
                            ->options(Sale::PAYMENT_METHODS)
                            ->default('transfer')
                            ->required(),
                        Select::make('payment_status')
                            ->label('Status Pembayaran')
                            ->options(Sale::PAYMENT_STATUSES)
                            ->default('belum_dibayar')
                            ->required(),
                        TextInput::make('paid_amount')
                            ->label('Nominal Dibayar (DP / Lunas)')
                            ->numeric()
                            ->prefix('Rp')
                            ->minValue(0)
                            ->default(0),
                        Select::make('order_status')
                            ->label('Status Pesanan')
                            ->options(Sale::ORDER_STATUSES)
                            ->default('baru')
                            ->live()
                            ->required(),
                        Textarea::make('cancellation_reason')
                            ->label('Alasan Pembatalan')
                            ->rows(2)
                            ->visible(fn (Get $get): bool => $get('order_status') === 'dibatalkan')
                            ->columnSpanFull(),
                        Textarea::make('notes')
                            ->label('Catatan Transaksi')
                            ->rows(2)
                            ->columnSpanFull(),
                    ]),
            ]);
    }

    private static function recalculateItemRow(Get $get, Set $set): void
    {
        $qty = max(1, (int) ($get('quantity') ?: 1));
        $unitPrice = max(0, (float) ($get('unit_price') ?: 0));
        $unitCost = max(0, (float) ($get('unit_cost') ?: 0));

        $set('subtotal', round($qty * $unitPrice, 2));
        $set('total_cost', round($qty * $unitCost, 2));
    }

    private static function recalculateSaleTotals(Get $get, Set $set): void
    {
        $items = $get('items') ?? [];
        $subtotal = 0.0;

        foreach ($items as $item) {
            $qty = max(1, (int) ($item['quantity'] ?? 1));
            $price = max(0, (float) ($item['unit_price'] ?? 0));
            $subtotal += round($qty * $price, 2);
        }

        $discount = max(0, (float) ($get('discount') ?: 0));
        $additionalCost = max(0, (float) ($get('additional_cost') ?: 0));
        $total = max(0, round($subtotal - $discount + $additionalCost, 2));

        $set('subtotal', $subtotal);
        $set('total', $total);
    }
}
