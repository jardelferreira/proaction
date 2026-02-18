<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Models\UserInvitation;
use App\Mail\UserInvitationMail;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class UserInvitationController extends Controller
{
    public function store(Request $request)
    {

        abort_if(
            User::where('email', $request->email)->exists(),
            409,
            'Este e-mail já possui uma conta.'
        );
        abort_if(
            UserInvitation::where('email', $request->email)->whereNotNull('accepted_at')->exists(),
            409,
            'Este e-mail já possui uma conta.'
        );

        $request->validate([
            'email' => ['required', 'email'],
        ]);

        $invitation = UserInvitation::create([
            'email' => $request->email,
            'invited_by' => Auth::id(),
            'expires_at' => now()->addDays(7),
        ]);

        Mail::to($invitation->email)
            ->send(new UserInvitationMail($invitation));

        return back()->with('feedback', [
            'status' => 'success',
            'message' => 'Convite enviado com sucesso.',
            'type' => 'toast',
        ]);

    }

    public function show(string $uuid)
    {
        $invitation = UserInvitation::where('uuid', $uuid)->firstOrFail();

        abort_unless($invitation->isValid(), 403);

        return Inertia::render('auth/AcceptInvitation', [
            'email' => $invitation->email,
            'uuid' => $uuid,
        ]);
    }

    public function accept(Request $request, string $uuid)
    {
        $invitation = UserInvitation::where('uuid', $uuid)->firstOrFail();

        abort_unless($invitation->isValid(), 403);

        $data = $request->validate([
            'password' => ['required', 'min:8', 'confirmed'],
            'name' => ['required','min:8']
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $invitation->email,
            'password' => Hash::make($data['password']),
        ]);

        $invitation->accepted_at = now();
        $invitation->save();

        $user->sendEmailVerificationNotification();

        Auth::login($user);

        return redirect()->route('verification.notice');
    }

    public function invite()
    {
        return Inertia::render('admin/users/Invite');
    }
}
