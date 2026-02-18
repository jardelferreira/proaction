<?php

namespace App\Jobs\Tenants;

use App\Models\TenantModel;
use Illuminate\Support\Facades\Log;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Spatie\Multitenancy\Jobs\NotTenantAware;

class RunMigrationsJob implements ShouldQueue, NotTenantAware
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 1;
    public $timeout = 180;
    public $tenant;

    public function __construct(
        public int $tenantId
    ) {  }

        public function handle(): void
        {
        $this->tenant = TenantModel::findOrFail($this->tenantId);;
        Log::info('Executando migrations do tenant', [
            'tenant_id' => $this->tenant->id,
            'database' => $this->tenant->database
        ]);

        Artisan::call('tenants:artisan', [
            'artisanCommand' => 'migrate --path=database/migrations/tenant --database=tenant',
            '--tenant' => [$this->tenant->id],
        ]);

        Log::info('Migrations executadas com sucesso', [
            'tenant_id' => $this->tenant->id
        ]);
    }
}
