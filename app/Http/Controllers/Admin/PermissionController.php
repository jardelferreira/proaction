<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PermissionController extends Controller
{
    public function index(){
        return Inertia::render('admin/permissions/Index',[
            'permissions' => Permission::all()
        ]);
    }
}
