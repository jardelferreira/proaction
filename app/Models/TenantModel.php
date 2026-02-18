<?php

namespace App\Models;

use Illuminate\Support\Str;
use App\Observers\TenantObserver;
use Spatie\Multitenancy\Models\Tenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;

#[ObservedBy([TenantObserver::class])]
class TenantModel extends Tenant
{
    protected $table = 'tenants';

     protected $fillable = [
        'uuid',
        'name',
        'domain',
        'slug',
        'email',
        'password',
        'legal_name',
        'document_type',
        'document_number',
        'is_active',
        'phone',
        'logo',
        'primary-color',
        'secondary-color',
        'settings',
    ];


    protected $casts = [
        'settings' => 'array',
        'is_active' => 'boolean',
    ];

    // protected static function booted()
    // {
    //     static::creating(function ($tenant) {
    //         $tenant->uuid = Str::uuid();
    //         $tenant->slug = Str::slug($tenant->name);
    //         $tenant->database = Str::random(10);
    //     });

    // }



}
