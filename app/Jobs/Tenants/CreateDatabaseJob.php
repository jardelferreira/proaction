<?php

namespace App\Jobs\Tenants;

use App\Models\TenantModel;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Queue\SerializesModels;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Spatie\Multitenancy\Jobs\NotTenantAware;

class CreateDatabaseJob implements ShouldQueue, NotTenantAware
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;
    public $tries = 1;
    public $tenant;
    /**
     * Create a new job instance.
     */
    public function __construct(
        public int $tenantId
    ) {}

        /**
         * Execute the job.
        */
        public function handle(): void
        {
        $this->tenant = TenantModel::findOrFail($this->tenantId);;
        Log::info('Criando banco de dados do tenant', [
            'tenant_id' => $this->tenant->id,
            'database' => $this->tenant->database
        ]);


        // Criar banco de dados
        DB::connection('landlord')->statement(
            "CREATE DATABASE IF NOT EXISTS `{$this->tenant->database}`
            CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
        );

        $this->tenant->update([
            'database_created_at' => now()
        ]);

        Log::info('Banco de dados criado com sucesso', [
            'tenant_id' => $this->tenant->id,
            'database' => $this->tenant->database
        ]);
    }

    public function failed(\Throwable $exception): void
    {
        Log::error('Falha ao criar banco de dados', [
            'tenant_id' => $this->tenant->id,
            'error' => $exception->getMessage()
        ]);
    }
}
