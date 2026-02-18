<?php

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Support\Str;
use NumberFormatter;

class TemplateResolverService
{
    public function resolve(?string $text, array $data = []): string
    {
        return $this->resolveDynamic($text, $data);
    }

    public function resolveDynamic(?string $text, array $data = []): string
    {
        if (!$text) {
            return '';
        }

        return preg_replace_callback('/{{\s*([^}]+)\s*}}/', function ($matches) use ($data) {
            $expression = trim($matches[1]);

            preg_match('/^([^\[]+)(?:\[(.+)\])?$/', $expression, $parts);

            $main = trim($parts[1]);
            $options = isset($parts[2]) ? trim($parts[2]) : null;

            $segments = explode('|', $main);
            $key = trim($segments[0]);
            $fallback = isset($segments[1]) ? trim($segments[1]) : '';

            if (str_starts_with($key, '#')) {
                $value = $this->processarComandoEspecial($key);
            } else {
                $value = $this->resolverChave($key, $data) ?? $fallback;
            }

            return $this->formatarResultado($value, $options);
        }, $text);
    }

    public function resolverChave(string $key, array $data)
    {
        $segments = explode('.', $key);
        $value = $data;

        foreach ($segments as $segment) {
            if (is_array($value) && array_key_exists($segment, $value)) {
                $value = $value[$segment];
            } else {
                return null;
            }
        }

        return $value;
    }

    public function processarComandoEspecial(string $command)
    {
        $now = Carbon::now('America/Sao_Paulo');

        return match (true) {

            $command === '#hoje' => $now,

            $command === '#agora' => $now->format('H:i'),

            $command === '#diasemana' =>
                $now->translatedFormat('l'),

            $command === '#uuid' =>
                Str::uuid()->toString(),

            // 🆕 NOVA FUNÇÃO: #data
            str_starts_with($command, '#data') =>
                $this->processCustomDateCommand($command, $now),

            preg_match('/#hoje([\+\-]\d+)([dmy])/', $command, $m) =>
                $this->dateMath($now, $m),

            default => null,
        };
    }

    /**
     * 🆕 Processa comandos do tipo:
     * #data:02/02/2026+1y
     * #data:2026-02-02+10d
     * #data
     */
    private function processCustomDateCommand(string $command, Carbon $defaultDate)
    {
        // Remove #data:
        $expression = str_replace('#data', '', $command);

        if (!$expression) {
            return $defaultDate;
        }

        $expression = ltrim($expression, ':');

        // Extrai a parte da data e possíveis operações
        preg_match('/^([^+\-]+)?([\+\-]\d+[dmy])?$/', $expression, $parts);

        $datePart = $parts[1] ?? null;
        $operation = $parts[2] ?? null;

        $baseDate = $this->parseUserDate($datePart) ?? $defaultDate;

        if ($operation) {
            preg_match('/([\+\-]\d+)([dmy])/', $operation, $m);
            return $this->dateMath($baseDate, $m);
        }

        return $baseDate;
    }

    /**
     * 🆕 Tenta interpretar datas em vários formatos
     */
    private function parseUserDate(?string $date)
    {
        if (!$date) {
            return null;
        }

        $formats = [
            'd/m/Y',
            'd-m-Y',
            'Y-m-d',
            'Y/m/d',
        ];

        foreach ($formats as $format) {
            try {
                return Carbon::createFromFormat($format, $date);
            } catch (\Exception $e) {
                // tenta próximo formato
            }
        }

        // Tenta parser automático do Carbon
        try {
            return Carbon::parse($date);
        } catch (\Exception $e) {
            return null;
        }
    }

    private function dateMath(Carbon $date, array $m)
    {
        $amount = (int) $m[1];
        $type = $m[2];

        return match ($type) {
            'd' => $date->copy()->addDays($amount),
            'm' => $date->copy()->addMonths($amount),
            'y' => $date->copy()->addYears($amount),
            default => $date,
        };
    }

    public function formatarResultado($value, ?string $options)
    {
        if ($value === null) {
            return '';
        }

        if ($value instanceof Carbon) {
            return $this->formatDate($value, $options);
        }

        if (is_numeric($value) && $options && str_contains($options, 'extenso')) {
            return $this->numberToWords($value);
        }

        if (is_string($value)) {
            return $this->applyTextModifiers($value, $options);
        }

        return (string) $value;
    }

    private function formatDate(Carbon $date, ?string $options)
    {
        if (!$options) {
            return $date->format('d/m/Y');
        }

        $mods = array_map('trim', explode('|', $options));

        $result = in_array('texto', $mods)
            ? $date->translatedFormat('d \d\e F \d\e Y')
            : $date->format('d/m/Y');

        return $this->applyTextModifiers($result, $options);
    }

    private function applyTextModifiers(string $value, ?string $options)
    {
        if (!$options) return $value;

        $mods = array_map('trim', explode('|', $options));

        if (in_array('minuscula', $mods)) {
            $value = mb_strtolower($value);
        }

        if (in_array('maiuscula', $mods)) {
            $value = mb_strtoupper($value);
        }

        if (in_array('primeira_maiuscula', $mods)) {
            $value = mb_convert_case($value, MB_CASE_TITLE, "UTF-8");
        }

        return $value;
    }

    private function numberToWords($number)
    {
        $fmt = new NumberFormatter("pt_BR", NumberFormatter::SPELLOUT);
        return $fmt->format($number);
    }
}
