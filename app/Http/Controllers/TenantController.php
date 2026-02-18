<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\TenantModel;
use Illuminate\Http\Request;
use App\Models\Tenant\TenantUser;

class TenantController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Inertia::render('admin/tenants/Index', [
            'tenants' => TenantModel::latest()->get(),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('admin/tenants/Create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string',
            'slug' => 'required|unique:tenants',
            'legal_name' => 'required',
            'document' => 'required',
            'email' => 'required|email',
        ]);

        $tenant = TenantUser::create($data);

        return redirect()
            ->route('admin.tenants.index')
            ->with('feedback', [
                'status' => 'success',
                'message' => 'Tenant criado com sucesso!',
                'type' => 'toast',
            ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }

}
