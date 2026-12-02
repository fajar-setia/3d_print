<?php

namespace App\Filament\Pages;

use App\Models\Setting;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Concerns\InteractsWithForms;
use Filament\Forms\Contracts\HasForms;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use UnitEnum;

class SettingsPage extends Page implements HasForms
{
    use InteractsWithForms;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCog6Tooth;

    protected static string|UnitEnum|null $navigationGroup = 'Laporan & Pengaturan';

    protected static ?string $navigationLabel = 'Pengaturan Bisnis';

    protected static ?string $title = 'Pengaturan Bisnis';

    protected static ?int $navigationSort = 2;

    protected string $view = 'filament.pages.settings-page';

    public ?array $data = [];

    public function mount(): void
    {
        $setting = Setting::current();

        $this->form->fill([
            'business_name' => $setting->business_name,
            'currency' => $setting->currency,
            'timezone' => $setting->timezone,
            'transaction_number_format' => $setting->transaction_number_format,
            'business_phone' => $setting->business_phone,
            'business_address' => $setting->business_address,
        ]);
    }

    public function form(Schema $schema): Schema
    {
        return $schema
            ->statePath('data')
            ->components([
                Section::make('Profil & Konfigurasi Bisnis')
                    ->columns(2)
                    ->schema([
                        TextInput::make('business_name')
                            ->label('Nama Bisnis')
                            ->required()
                            ->maxLength(255),
                        TextInput::make('business_phone')
                            ->label('Nomor Kontak Bisnis')
                            ->maxLength(50),
                        Select::make('currency')
                            ->label('Mata Uang')
                            ->options([
                                'IDR' => 'IDR (Rupiah)',
                            ])
                            ->required(),
                        Select::make('timezone')
                            ->label('Zona Waktu')
                            ->options([
                                'Asia/Jakarta' => 'Asia/Jakarta (WIB)',
                                'Asia/Makassar' => 'Asia/Makassar (WITA)',
                                'Asia/Jayapura' => 'Asia/Jayapura (WIT)',
                            ])
                            ->required(),
                        TextInput::make('transaction_number_format')
                            ->label('Format Nomor Transaksi')
                            ->helperText('Gunakan {Y} tahun, {m} bulan, {d} tanggal, dan {000} urutan. Contoh: INV-{Y}{m}{d}-{000}')
                            ->required()
                            ->maxLength(100)
                            ->columnSpanFull(),
                        Textarea::make('business_address')
                            ->label('Alamat Bisnis')
                            ->rows(3)
                            ->columnSpanFull(),
                    ]),
            ]);
    }

    public function save(): void
    {
        $state = $this->form->getState();

        Setting::current()->update($state);

        Notification::make()
            ->title('Pengaturan berhasil disimpan')
            ->success()
            ->send();
    }

    protected function getFormActions(): array
    {
        return [
            Action::make('save')
                ->label('Simpan Pengaturan')
                ->submit('save'),
        ];
    }
}
