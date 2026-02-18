<?php

namespace App\Jobs\Tenants;

use App\Models\TenantModel;
use Illuminate\Support\Facades\Log;
use Illuminate\Queue\SerializesModels;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Spatie\Multitenancy\Jobs\NotTenantAware;

class ActivateTenantJob implements ShouldQueue, NotTenantAware
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 1;
    public $tenant;

    public function __construct(
        public int $tenantId
    ) {}

    public function handle(): void
    {
        $this->tenant = TenantModel::findOrFail($this->tenantId);;
        Log::info('Ativando tenant', [
            'tenant_id' => $this->tenant->id
        ]);

        $this->tenant->update([
            'is_active' => true
        ]);

        Log::info('Tenant ativado com sucesso - Provisionamento completo', [
            'tenant_id' => $this->tenant->id,
            'tenant_name' => $this->tenant->name
        ]);

        // Você pode disparar eventos ou notificações aqui
        // event(new TenantProvisioned($this->tenant));
    }

    public function failed(\Throwable $exception): void
    {
        Log::error('Falha ao ativar tenant', [
            'tenant_id' => $this->tenant->id,
            'error' => $exception->getMessage()
        ]);
    }
}
