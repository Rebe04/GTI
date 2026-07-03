<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

use App\Models\Area;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $area = Area::create([
            'nombre' => 'Dirección TI',
        ]);

        $user = User::create([
            'name' => 'Super Admin',
            'email' => 'admin@gti.local',
            'password' => Hash::make('password'),
            'area_id' => $area->id,
        ]);

        $user->assignRole('SuperAdmin');
    }
}
