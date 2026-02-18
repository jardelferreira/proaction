<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Model;
use Spatie\Multitenancy\Models\Concerns\UsesTenantConnection;
use Spatie\Permission\Models\Permission;

class TenantPermission extends Permission
{
    use UsesTenantConnection;

    protected $table = 'permissions';
}
