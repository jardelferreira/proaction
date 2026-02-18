<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::create('tenants', function (Blueprint $table) {
            $table->id();
            $table->uuid();
            $table->string('name');
            $table->string('domain')->unique();
            $table->string('database')->unique();
            $table->string('slug')->unique();
            $table->string('email')->unique();
            $table->string('password');
            $table->string('legal_name');
            $table->string('document_type');
            $table->string('document_number');
            $table->string('phone')->nullable();
            $table->string('logo')->nullable();
            $table->string('primary_color')->nullable();
            $table->string('secondary_color')->nullable();
            $table->boolean('is_active')->default(false);
            $table->json('settings')->nullable();
            // Rastreabilidade do provisionamento
            $table->timestamp('database_created_at')->nullable();
            $table->timestamp('migrations_run_at')->nullable();
            $table->timestamp('seeds_run_at')->nullable();
            $table->timestamp('master_user_created_at')->nullable();
            $table->timestamp('sync_permissions_user_created_at')->nullable();
            $table->timestamp('activated_at')->nullable();
            $table->timestamp('provisioning_completed_at')->nullable();
            $table->timestamp('provisioning_failed_at')->nullable();
            $table->text('provisioning_error')->nullable();
            $table->timestamps();
        });
    }

    public function down():void{
        Schema::dropIfExists('tenants');
    }

};

