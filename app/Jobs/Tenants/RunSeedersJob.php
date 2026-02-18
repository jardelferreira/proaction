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

class RunSeedersJob implements ShouldQueue, NotTenantAware
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 1;
    public $timeout = 120;
    public $tenant;

    public function __construct(
        public int $tenantId
    ) { }

        public function handle(): void
        {
        $this->tenant = TenantModel::findOrFail($this->tenantId);;
        Log::info('Executando seeds do tenant', [
            'tenant_id' => $this->tenant->id
        ]);

        $this->tenant->makeCurrent();

       Artisan::call('tenants:artisan', [
            'artisanCommand' => 'db:seed --database=tenant',
            '--tenant' => [$this->tenant->id],
        ]);

        $this->tenant->update([
            'seeds_run_at' => now()
        ]);

        Log::info('Seeds executadas com sucesso', [
            'tenant_id' => $this->tenant->id
        ]);
    }

    public function failed(\Throwable $exception): void
    {
        Log::error('Falha ao executar seeds', [
            'tenant_id' => $this->tenant->id,
            'error' => $exception->getMessage()
        ]);
    }
}
