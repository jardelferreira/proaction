<?php

namespace App\Jobs\Tenants;

use App\Models\TenantModel;
use Illuminate\Support\Str;
use App\Models\Tenant\TenantUser;
use Illuminate\Support\Facades\Log;
use Illuminate\Queue\SerializesModels;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Spatie\Multitenancy\Jobs\NotTenantAware;

class CreateMasterUserJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 1;
    public $tenant;
    public function __construct(
        public int $tenantId
        ) {
        $this->tenant = TenantModel::findOrFail($this->tenantId);
        $this->tenant->makeCurrent();

    }

    public function handle(): void
    {

        Log::info('Criando usuário master do tenant', [
            'tenant_id' => $this->tenant->id,
            'email' => $this->tenant->email
        ]);

        TenantUser::create([
            'name' => $this->tenant->name,
            'email' => $this->tenant->email,
            'password' => $this->tenant->password,
            'active' => true,
            'uuid' => Str::uuid()
        ]);

        Log::info('Usuário master criado com sucesso', [
            'tenant_id' => $this->tenant->id,
            'email' => $this->tenant->email
        ]);
    }

    public function failed(\Throwable $exception): void
    {
        Log::error('Falha ao criar usuário master', [
            'tenant_id' => $this->tenant->id,
            'error' => $exception->getMessage()
        ]);
    }
}
