<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::firstOrCreate([
            'name' => 'Adminstrador',
            'uuid' => Str::uuid(),
            'email' => 'proaction.adm@mail.com',
            'active' => true,
            'password' => Hash::make('proaction123'),
            'email_verified_at' => date('Y-m-d H:i:s')
        ]);
    }
}
