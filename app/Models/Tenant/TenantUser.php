<?php

namespace App\Models\Tenant;

use App\Models\User;
use Spatie\Permission\Traits\HasRoles;
use Illuminate\Notifications\Notifiable;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Spatie\Multitenancy\Models\Concerns\UsesTenantConnection;

class TenantUser extends Authenticatable
{
    use Notifiable,HasRoles, HasFactory, UsesTenantConnection;

    protected $fillable = ['name','email','domain','uuid','password','active'];

    protected $table = 'users';
    protected $guard_name = 'web';
}
