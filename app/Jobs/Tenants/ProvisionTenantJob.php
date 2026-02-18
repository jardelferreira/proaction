<?php

namespace App\Jobs\Tenants;

use App\Models\TenantModel;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Log;
use Illuminate\Queue\SerializesModels;
use App\Jobs\Tenants\ActivateTenantJob;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Spatie\Multitenancy\Jobs\NotTenantAware;

class ProvisionTenantJob implements ShouldQueue, NotTenantAware
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 1;
    public $timeout = 300;

    public function __construct(
        public TenantModel $tenant
    ) {}

    public function handle(): void
    {
        Log::info('Iniciando provisionamento do tenant', [
            'tenant_id' => $this->tenant->id,
            'tenant_name' => $this->tenant->name
        ]);

        try {
            // Cria uma cadeia de jobs com rastreabilidade
            Bus::chain([
                // new CreateDatabaseJob($this->tenant),
                // new RunMigrationsJob($this->tenant),
                // new RunSeedersJob($this->tenant),
                new CreateMasterUserJob($this->tenant->id),
                new ActivateTenantJob($this->tenant->id),
            ])
            ->catch(function (\Throwable $e) {
                // Executado se qualquer job da cadeia falhar
                $this->handleProvisioningFailure($e);
            })
            ->dispatch();

        } catch (\Throwable $e) {
            $this->handleProvisioningFailure($e);
            throw $e;
        }
    }

    private function handleProvisioningFailure(\Throwable $e): void
    {
        Log::error('Falha no provisionamento do tenant', [
            'tenant_id' => $this->tenant->id,
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString()
        ]);

        $this->tenant->update([
            'status' => false,
            'provisioning_error' => $e->getMessage(),
            'provisioning_failed_at' => now()
        ]);
    }
}
