<?php

use Carbon\Carbon;

if (! function_exists('resolveDynamic')) {

    function resolveDynamic(?string $text, array $data = [])
    {
        if (!$text) {
            return '';
        }

        return preg_replace_callback('/{{\s*([^}]+)\s*}}/', function ($matches) use ($data) {

            $expression = trim($matches[1]);

            // Separa conteúdo principal e opções [ ... ]
            preg_match('/^([^\[]+)(?:\[(.+)\])?$/', $expression, $parts);

            $main = trim($parts[1]);
            $options = isset($parts[2]) ? trim($parts[2]) : null;

            // Separar fallback
            $segments = explode('|', $main);
            $key = trim($segments[0]);
            $fallback = isset($segments[1]) ? trim($segments[1]) : '';

            // Comando especial (#...)
            if (str_starts_with($key, '#')) {
                $value = processarComandoEspecial($key);
            } else {
                $value = resolverChave($key, $data) ?? $fallback;
            }

            return formatarResultado($value, $options);

        }, $text);
    }
}

if (! function_exists('resolverChave')) {

    function resolverChave(string $key, array $data)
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
}

if (! function_exists('processarComandoEspecial')) {

    function processarComandoEspecial(string $command)
    {
        $hoje = Carbon::now('America/Sao_Paulo');

        // #hoje
        if ($command === '#hoje') {
            return $hoje;
        }

        // Operações tipo: #hoje+10d, #hoje-2m, #hoje+1y
        if (preg_match('/#hoje([\+\-]\d+)([dmy])/', $command, $m)) {

            $amount = (int) $m[1];
            $type = $m[2];

            return match ($type) {
                'd' => $hoje->copy()->addDays($amount),
                'm' => $hoje->copy()->addMonths($amount),
                'y' => $hoje->copy()->addYears($amount),
                default => $hoje,
            };
        }

        return null;
    }
}

if (! function_exists('formatarResultado')) {

    function formatarResultado($value, ?string $options)
    {
        if ($value === null) {
            return '';
        }

        // Se for Carbon (data)
        if ($value instanceof Carbon) {

            // Opções para datas
            if ($options) {
                $modifiers = array_map('trim', explode('|', $options));

                // Converter para texto por extenso
                if (in_array('texto', $modifiers)) {
                    $value = $value->translatedFormat('d \d\e F \d\e Y');
                } else {
                    $value = $value->format('d/m/Y');
                }

                // Transformações de texto
                if (in_array('minuscula', $modifiers)) {
                    $value = mb_strtolower($value);
                }

                if (in_array('maiuscula', $modifiers)) {
                    $value = mb_strtoupper($value);
                }

                if (in_array('primeira_maiuscula', $modifiers)) {
                    $value = mb_convert_case($value, MB_CASE_TITLE, "UTF-8");
                }

                return $value;
            }

            // Sem opções: padrão data curta
            return $value->format('d/m/Y');
        }

        // Para strings comuns
        if (is_string($value)) {
            if ($options) {
                $modifiers = array_map('trim', explode('|', $options));

                if (in_array('minuscula', $modifiers)) {
                    $value = mb_strtolower($value);
                }

                if (in_array('maiuscula', $modifiers)) {
                    $value = mb_strtoupper($value);
                }

                if (in_array('primeira_maiuscula', $modifiers)) {
                    $value = mb_convert_case($value, MB_CASE_TITLE, "UTF-8");
                }
            }

            return $value;
        }

        return (string) $value;
    }
}
