<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Multitenancy\Models\Tenant;
use Database\Seeders\Tenants\TenantRolePermissionSeeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        Tenant::checkCurrent()
            ? $this->runTenantSpecificSeeders()
            : $this->runLandlordSpecificSeeders();
    }

    public function runTenantSpecificSeeders()
    {
        $this->call([
            TenantRolePermissionSeeder::class
        ]);
    }

    public function runLandlordSpecificSeeders()
    {
          $this->call([
            UserSeeder::class,
            RolePermissionSeeder::class
        ]);
    }
}
