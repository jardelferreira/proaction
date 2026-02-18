<?php

namespace App\Jobs\Tenants;

use App\Models\TenantModel;
use Illuminate\Bus\Queueable;
use App\Mail\TenantAccessReadyMail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Queue\SerializesModels;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Spatie\Multitenancy\Jobs\NotTenantAware;

class SendTenantAccessEmailJob implements ShouldQueue, NotTenantAware
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 3;
    public $timeout = 60;

    public function __construct(
        public int $tenantId
    ) {}

    public function handle(): void
    {
        $tenant = TenantModel::findOrFail($this->tenantId);
        Log::info("Enviando Email para o tenant",[
            'tenant_id' => $tenant->id,
            'email' => $tenant->email,
            'active' => $tenant->is_active

        ]);

        // Opcional: garantir que só envia se estiver ativo
        if (!$tenant->is_active) {
            return;
        }

        Mail::to($tenant->email)->send(
            new TenantAccessReadyMail($tenant)
        );
    }

    public function failed(\Throwable $e): void
    {
        Log::error('Falha ao enviar email de acesso do tenant', [
            'tenant_id' => $this->tenantId,
            'error' => $e->getMessage(),
        ]);
    }
}
