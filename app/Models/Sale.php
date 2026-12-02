<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Sale extends Model
{
    use SoftDeletes;

    public const PAYMENT_METHODS = [
        'tunai' => 'Tunai',
        'transfer' => 'Transfer Bank',
        'e_wallet' => 'E-Wallet',
        'lainnya' => 'Lainnya',
    ];

    public const PAYMENT_STATUSES = [
        'belum_dibayar' => 'Belum Dibayar',
        'sebagian' => 'Sebagian (DP)',
        'lunas' => 'Lunas',
    ];

    public const ORDER_STATUSES = [
        'baru' => 'Baru',
        'diproses' => 'Diproses',
        'selesai' => 'Selesai',
        'dibatalkan' => 'Dibatalkan',
    ];

    protected $fillable = [
        'transaction_number',
        'transaction_date',
        'customer_name',
        'customer_contact',
        'subtotal',
        'discount',
        'additional_cost',
        'total',
        'paid_amount',
        'payment_method',
        'payment_status',
        'order_status',
        'cancelled_at',
        'cancellation_reason',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'transaction_date' => 'date',
            'subtotal' => 'decimal:2',
            'discount' => 'decimal:2',
            'additional_cost' => 'decimal:2',
            'total' => 'decimal:2',
            'paid_amount' => 'decimal:2',
            'cancelled_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Sale $sale): void {
            if (empty($sale->transaction_number)) {
                $sale->transaction_number = static::generateTransactionNumber($sale->transaction_date?->toDateString());
            }

            if (empty($sale->created_by) && auth()->check()) {
                $sale->created_by = auth()->id();
            }
        });

        static::saving(function (Sale $sale): void {
            if ($sale->order_status === 'dibatalkan' && $sale->cancelled_at === null) {
                $sale->cancelled_at = now();
            } elseif ($sale->order_status !== 'dibatalkan' && $sale->cancelled_at !== null) {
                $sale->cancelled_at = null;
            }
        });
    }

    public function items(): HasMany
    {
        return $this->hasMany(SaleItem::class);
    }

    public function expenses(): HasMany
    {
        return $this->hasMany(Expense::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function scopeNotCancelled(Builder $query): Builder
    {
        return $query->where('order_status', '!=', 'dibatalkan');
    }

    public function recalculateTotals(): void
    {
        $subtotal = (float) $this->items()->sum('subtotal');
        $discount = max(0, (float) $this->discount);
        $additionalCost = max(0, (float) $this->additional_cost);
        $total = max(0, $subtotal - $discount + $additionalCost);

        $this->updateQuietly([
            'subtotal' => $subtotal,
            'total' => $total,
        ]);
    }

    public static function generateTransactionNumber(?string $date = null): string
    {
        $carbon = $date ? now()->parse($date) : now();
        $format = Setting::current()->transaction_number_format ?: 'INV-{Y}{m}{d}-{000}';

        $prefix = str_replace(
            ['{Y}', '{m}', '{d}'],
            [$carbon->format('Y'), $carbon->format('m'), $carbon->format('d')],
            $format
        );

        $basePrefix = preg_replace('/\{0+\}/', '', $prefix);
        $count = static::withTrashed()
            ->where('transaction_number', 'like', $basePrefix . '%')
            ->count();

        $sequence = $count + 1;

        do {
            $candidate = preg_replace_callback('/\{(0+)\}/', function (array $matches) use ($sequence): string {
                return str_pad((string) $sequence, strlen($matches[1]), '0', STR_PAD_LEFT);
            }, $prefix);

            if ($candidate === $prefix) {
                $candidate = $prefix . '-' . str_pad((string) $sequence, 3, '0', STR_PAD_LEFT);
            }

            $exists = static::withTrashed()->where('transaction_number', $candidate)->exists();
            $sequence++;
        } while ($exists);

        return $candidate;
    }
}
