<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\TenantController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\UserInvitationController;
use App\Http\Controllers\Admin\PermissionController;
use App\Http\Controllers\Admin\TenantInvitationController;

Route::middleware(['auth','verified'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/users/create', [UserController::class, 'create'])
        ->middleware(['permission:users-create'])
        ->name('users.create');

    Route::post('/users', [UserController::class, 'store'])
        ->middleware(['permission:users-create'])
        ->name('users.store');

    Route::post('/invitations', [UserInvitationController::class, 'store'])
    ->middleware('permission:users-manager')
    ->name('invitations.store');

    Route::get('users/invite',[UserInvitationController::class,'invite'])->name('users.invite');

    Route::get('permissions',[PermissionController::class,'index'])->name('permissions');

     Route::resource('tenants', TenantController::class);
     Route::get('tenants/invite',[TenantInvitationController::class,'invite'])->name('tenants.invite');
     Route::post('/tenants/invitations', [TenantInvitationController::class, 'store'])
    ->middleware('permission:users-manager')
    ->name('tenants.invitations.store');
});
