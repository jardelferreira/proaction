<?php

namespace App\Observers;

use App\Models\TenantModel;
use Illuminate\Support\Str;
use App\Jobs\Tenants\RunSeedersJob;
use Illuminate\Support\Facades\Bus;
use App\Jobs\Tenants\RunMigrationsJob;
use App\Jobs\Tenants\ActivateTenantJob;
use App\Jobs\Tenants\CreateDatabaseJob;
use App\Jobs\Tenants\ProvisionTenantJob;
use App\Jobs\Tenants\CreateMasterUserJob;
use App\Jobs\Tenants\SendTenantAccessEmailJob;
use App\Jobs\Tenants\SyncPermissionsMasterUserJob;
use Illuminate\Support\Facades\Hash;

class TenantObserver
{
    public function creating(TenantModel $tenant)
    {
        $host = config('app.base_domain','localhost');
        $tenant->uuid = Str::uuid();
        $tenant->slug = Str::slug($tenant->name);
        $tenant->database = "{$tenant->domain}_" . Str::random(10);
        $tenant->domain = "{$tenant->domain}.{$host}";
        $tenant->password = Hash::make($tenant->password);
    }

    public function created(TenantModel $tenant)
    {
        Bus::chain([
            new CreateDatabaseJob($tenant->id),
            new RunMigrationsJob($tenant->id),
            new RunSeedersJob($tenant->id),
            new CreateMasterUserJob($tenant->id),
            new SyncPermissionsMasterUserJob($tenant->id),
            new ActivateTenantJob($tenant->id),
            new SendTenantAccessEmailJob($tenant->id),
        ])->dispatch();
    }
}
