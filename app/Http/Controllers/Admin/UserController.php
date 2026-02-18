<?php

namespace App\Http\Controllers\Admin;

use App\Models\User;
use Inertia\Inertia;
use App\Models\Permission;
use Illuminate\Http\Request;
use App\Models\UserInvitation;
use Spatie\Permission\Models\Role;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use App\Http\Requests\UserStoreRequest;

class UserController extends Controller
{
    public function index(){
        // dd(Auth::user(), date('Y-m-d H:i:s'));
        // dd(UserInvitation::where('email', 'fulano@mail')->whereNotNull('accepted_at')->exists());
        return Inertia::render('admin/users/Index',[
            'users' => User::select('id','name','email', 'created_at')->get()
        ]);
    }

    public function create(){
        return Inertia::render('admin/users/Create');
    }

    public function store(UserStoreRequest $request)
    {
        User::create($request->all());

        return redirect()->route('admin.users');
    }
}
