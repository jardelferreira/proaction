<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\TemplateController;
use Inertia\Inertia;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CertificateBatchController;

Route::get('locatarios', function () {
    return Inertia::render('tenant/Dashboard');
})->middleware('tenant');

Route::middleware('tenant')->get('locatarios/login', function () {
    return Inertia::render('auth/TenantLogin');
})->name('tenant.loginpage');
Route::middleware('tenant')->post('locatarios/login', [AuthenticatedSessionController::class, 'tenantStore'])->name('tenant.login');
Route::middleware('tenant', 'auth:tenant')->get('locatarios/painel', function () {
    return Inertia::render('tenant/Dashboard');
})->name('tenant.dashboard');

Route::get("locatarios/preview", function () {
    return Inertia::render('Preview');
})->middleware('auth:tenant');

Route::middleware('auth:tenant')->group(function () {
    Route::post('templates/{template}/batch-upload', [TemplateController::class, 'batchUpload'])
        ->name('templates.batch-upload');

    Route::post('templates/{template}/batch/generate', [CertificateBatchController::class, 'generateBatchPdfs']);
    Route::post('templates/{template}/batch/stream', [CertificateBatchController::class, 'generateBatchPdfsStream']);
    Route::post('templates/{template}/batch/progress', [CertificateBatchController::class, 'generateBatchPdfsWithProgress']);
});
