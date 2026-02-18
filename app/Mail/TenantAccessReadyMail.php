<?php

namespace App\Mail;

use App\Models\TenantModel;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class TenantAccessReadyMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public TenantModel $tenant
    ) {}

    public function build()
    {
        return $this
            ->subject('Seu acesso à plataforma está pronto 🚀')
            ->view('mail.access-ready')
            ->with([
                'tenantName' => $this->tenant->name,
                'accessUrl' => $this->accessUrl(),
            ]);
    }

    protected function accessUrl(): string
    {
        return sprintf(
            '%s://%s%s/locatarios/login',
            parse_url(config('app.url'), PHP_URL_SCHEME),
            $this->tenant->domain,
            ($port = parse_url(config('app.url'), PHP_URL_PORT)) ? ":{$port}" : ''
        );
    }
}
