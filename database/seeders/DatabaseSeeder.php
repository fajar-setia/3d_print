<?php

namespace Database\Seeders;

use App\Models\ExpenseCategory;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@3dsales.local'],
            [
                'name' => 'Admin',
                'password' => Hash::make('password'),
                'is_active' => true,
            ]
        );

        Setting::current();

        $expenseCategories = [
            ['name' => 'Filament / Material', 'description' => 'Pembelian filament, resin, dan bahan cetak 3D'],
            ['name' => 'Listrik', 'description' => 'Biaya listrik operasional printer dan workshop'],
            ['name' => 'Packaging', 'description' => 'Dus, bubble wrap, lakban, dan kemasan pengiriman'],
            ['name' => 'Ongkos Kerja', 'description' => 'Biaya tenaga kerja atau finishing'],
            ['name' => 'Perawatan Mesin', 'description' => 'Nozzle, belt, pelumas, spare part, dan maintenance printer'],
            ['name' => 'Pengeluaran Lain', 'description' => 'Biaya operasional lainnya'],
        ];

        foreach ($expenseCategories as $category) {
            ExpenseCategory::firstOrCreate(
                ['name' => $category['name']],
                ['description' => $category['description'], 'is_active' => true]
            );
        }
    }
}
