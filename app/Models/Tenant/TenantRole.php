<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Model;
use Spatie\Multitenancy\Models\Concerns\UsesTenantConnection;
use Spatie\Permission\Models\Role;

class TenantRole extends Role
{
    use UsesTenantConnection;

    protected $table = 'roles';
}
