<?php

namespace App\Http\Controllers\Admin;

use Inertia\Inertia;
use App\Models\TenantModel;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use App\Models\TenantInvitation;
use App\Models\Tenant\TenantUser;
use App\Mail\TenantInvitationMail;
use App\Http\Controllers\Controller;
use App\Http\Requests\TenantInvitationStoreRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class TenantInvitationController extends Controller
{
    public function store(Request $request)
    {

        abort_if(
            TenantModel::where('email', $request->email)->exists(),
            409,
            'Este e-mail já possui uma conta.'
        );
        abort_if(
            TenantInvitation::where('email', $request->email)->whereNotNull('accepted_at')->exists(),
            409,
            'Este e-mail já possui uma conta.'
        );

        $request->validate([
            'email' => ['required', 'email'],
        ]);

        $invitation = TenantInvitation::create([
            'email' => $request->email,
            'invited_by' => Auth::id(),
            'expires_at' => now()->addDays(7),
        ]);

        Mail::to($invitation->email)
            ->send(new TenantInvitationMail($invitation));

        return back()->with('feedback', [
            'status' => 'success',
            'message' => 'Convite enviado com sucesso.',
            'type' => 'toast',
        ]);
    }

    public function show(string $uuid)
    {
        $invitation = TenantInvitation::where('uuid', $uuid)->firstOrFail();

        abort_unless($invitation->isValid(), 403);

        return Inertia::render('auth/TenantAcceptInvitation', [
            'email' => $invitation->email,
            'uuid' => $uuid,
        ]);
    }

    public function accept(TenantInvitationStoreRequest $request, string $uuid)
    {
        $invitation = TenantInvitation::where('uuid', $uuid)->firstOrFail();
        abort_unless($invitation->isValid(), 403);

        TenantModel::create($request->all());

        $invitation->accepted_at = now();
        $invitation->save();


        return redirect()->route('tenants.invitations.feedback');
    }

    public function invite()
    {
        return Inertia::render('admin/tenants/Invite');
    }

    public function invitationFeedback(){
        return Inertia::render('admin/tenants/FeedbackInvitation');
    }
}
