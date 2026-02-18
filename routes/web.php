<?php

use Inertia\Inertia;
use App\Jobs\JobTest;
use App\Models\Template;
use App\Models\TenantModel;
use Illuminate\Http\Request;
use App\Models\UserInvitation;
use App\Jobs\Tenants\RunSeedersJob;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;
use App\Jobs\Tenants\RunMigrationsJob;
use App\Jobs\Tenants\ActivateTenantJob;
use App\Jobs\Tenants\CreateDatabaseJob;
use App\Jobs\Tenants\CreateMasterUserJob;
use App\Http\Controllers\TemplateController;
use App\Http\Controllers\GalleryController;
use App\Jobs\Tenants\RunTenantMigrationsJob;
use App\Http\Controllers\Admin\UserController;
use App\Jobs\Tenants\SendTenantAccessEmailJob;
use App\Http\Controllers\UserInvitationController;
use App\Jobs\Tenants\SyncPermissionsMasterUserJob;
use Illuminate\Foundation\Auth\EmailVerificationRequest;
use App\Http\Controllers\Admin\TenantInvitationController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Models\Tenant\TenantUser;

Route::get('/', function () {
    return Inertia::render('Home');
})->name('home');

Route::get("/editor", function () {
    return Inertia::render('Editor');
})->name('editor');

Route::post("editor/store", [TemplateController::class, 'store'])->name('editor.store');
Route::get("editor/export", [TemplateController::class, 'export'])->name('editor.export');
Route::get("editor/templates", [TemplateController::class, 'templates'])->name('editor.templates');
Route::get("editor/template/{template}", [TemplateController::class, 'template'])->name('editor.template');
Route::get("editor/gallery", [GalleryController::class, 'index'])->name('editor.gallery');
Route::post("editor/gallery", [GalleryController::class, 'store'])->name('editor.gallery.store');
Route::delete("editor/gallery", [GalleryController::class, 'destroy'])->name('editor.gallery.destroy');

Route::post('templates/{template}/batch-upload', [TemplateController::class, 'batchUpload'])
    ->middleware(['auth:tenant', 'verified'])
    ->name('templates.batch-upload');

Route::get("/preview", function () {
    return Inertia::render('Preview');
});
Route::middleware(['auth', 'verified'])->get('dashboard', function () {
    return Inertia::render('admin/Dashboard');
})->name('dashboard');

Route::get('logout', [AuthenticatedSessionController::class, 'logout'])->name('logout');
Route::get('dashboard/users', [UserController::class, 'index'])->middleware('auth')->name('admin.users');


Route::get('/invite/{uuid}', [UserInvitationController::class, 'show'])
    ->name('invite.accept');

Route::post('/invite/{uuid}', [UserInvitationController::class, 'accept'])->name('invitations.accept');
Route::post('/tenants/invite/{uuid}', [TenantInvitationController::class, 'accept'])->name('tenants.invitations.accept');

Route::get('teste', function () {
    // dispatch(new JobTest());
    // return resolveDynamic("{{#hoje+10d [texto]}}");
    return view('docs.resolve-dynamic');
    // TenantModel::first()->execute(function (TenantModel $tenant) {

    //     $user = TenantUser::first();
    //     dd(Hash::check('alpha123',$tenant->password), $user->password == $tenant->password, $user, $tenant);
    // });
    // $template = Template::first();

    // // dispatch(new CreateMasterUserJob($tenant->id));
    // $tenant->makeCurrent();
    // dispatch(new SendTenantAccessEmailJob($tenant->id));
    // // Bus::chain([
    // //     new CreateDatabaseJob($tenant->id),
    // //     new RunMigrationsJob($tenant->id),
    // //     new RunSeedersJob($tenant->id),
    // //     new CreateMasterUserJob($tenant->id),
    // //     new SyncPermissionsMasterUserJob($tenant->id),
    // //     new ActivateTenantJob($tenant->id),
    // //     new SendTenantAccessEmailJob($tenant->id),
    // // ])->dispatch();
});
Route::get('tenants/invite/{uuid}', [TenantInvitationController::class, 'show'])->name('tenants.invite.show');
Route::get('/tenants/feedback', [TenantInvitationController::class, 'invitationFeedback'])->name('tenants.invitations.feedback');
Route::get('/tenant', function () {
    return TenantModel::current();
})->middleware('tenant')->name('tenant');

Route::get('/debug-tenant', function (Request $request) {
    return $request->getHost();
});

// require_once __DIR__ . "/auth.php";
// require_once __DIR__ . "/admin.php";
