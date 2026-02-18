<?php

namespace App\Jobs\Tenants;

use Throwable;
use App\Models\Tenant\TenantUser;
use Illuminate\Support\Facades\Log;
use Illuminate\Queue\SerializesModels;
use Spatie\Multitenancy\Models\Tenant;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Spatie\Multitenancy\Jobs\NotTenantAware;

class SyncPermissionsMasterUserJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(
        public int $tenantId
    ) {}

    public function handle(): void
    {
        $tenant = Tenant::findOrFail($this->tenantId);

        Log::info('Vinculando permissões para super-user', [
            'tenant_id' => $tenant->id,
            'email' => $tenant->email,
        ]);

        $tenant->makeCurrent();
        $user = TenantUser::firstOrFail();
        $user->assignRole('super-admin');

        Log::info('Permissões vinculadas para user master', [
            'tenant_id' => $tenant->id,
            'email' => $tenant->email,
            'user' => $user,
        ]);
    }

    public function failed(Throwable $exception): void
    {
        Log::error('Falha ao vincular permissões ao usuário', [
            'tenant_id' => $this->tenantId,
            'error' => $exception->getMessage(),
        ]);
    }
}
