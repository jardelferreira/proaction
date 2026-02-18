<?php

use Illuminate\Support\Str;

use App\Services\TemplateResolverService;

if (! function_exists('templateResolver')) {
    function templateResolver($text, $data = [])
    {
        return app(TemplateResolverService::class)
            ->resolve($text, $data);
    }
}

// if (! function_exists('resolveDynamic')) {
//     function resolveDynamic(?string $text, array $data = [])
//     {
//         if (!$text) return '';

//         return preg_replace_callback('/{{\s*([^}]+)\s*}}/', function ($m) use ($data) {
//             return $data[trim($m[1])] ?? '';
//         }, $text);
//     }
// }

// if (! function_exists('resolveDynamic')) {
//     function resolveDynamic(?string $text, array $data = [])
//     {
//         if (!$text) {
//             return '';
//         }

//         return preg_replace_callback('/{{\s*([^}]+)\s*}}/', function ($matches) use ($data) {

//             // Exemplo de entrada: "user.name | desconhecido"
//             $expression = $matches[1];

//             // Separa chave e fallback
//             $parts = explode('|', $expression);

//             $key = trim($parts[0]);
//             $fallback = isset($parts[1]) ? trim($parts[1]) : '';

//             // Suporte a chaves aninhadas com ponto (ex: user.name)
//             $segments = explode('.', $key);

//             $value = $data;

//             foreach ($segments as $segment) {
//                 if (is_array($value) && array_key_exists($segment, $value)) {
//                     $value = $value[$segment];
//                 } else {
//                     // Se não encontrou, usa o fallback
//                     return $fallback;
//                 }
//             }

//             // Tratamento de tipos especiais
//             if ($value instanceof \DateTime) {
//                 return $value->format('d/m/Y');
//             }

//             if (is_object($value)) {
//                 return method_exists($value, '__toString')
//                     ? (string) $value
//                     : $fallback;
//             }

//             // Se o valor final for vazio, retorna fallback
//             if ($value === null || $value === '') {
//                 return $fallback;
//             }

//             return (string) $value;
//         }, $text);
//     }
// }


// function styleFromElement(array $el): string
// {
//     $s = $el['style'] ?? [];

//     $x = $el['position']['x'] ?? 0;
//     $y = $el['position']['y'] ?? 0;

//     $w = $el['size']['width'] ?? 0;
//     $h = $el['size']['height'] ?? 0;

//     $rotation = $el['rotation'] ?? 0;
//     $opacity = $el['opacity'] ?? 1;

//     $italic = !empty($s['italic']) ? 'italic' : 'normal';
//     $underline = !empty($s['underline']) ? 'underline' : 'none';

//     return sprintf(
//         "position:absolute;
//          left:%dpx;
//          top:%dpx;
//          width:%dpx;
//          height:%dpx;

//          font-family:'%s';
//          font-size:%dpx;
//          font-weight:%d;
//          font-style:%s;
//          text-decoration:%s;
//          color:%s;
//          text-align:%s;

//          opacity:%s;

//          white-space:pre-wrap;
//          line-height:1;

//          transform: rotate(%ddeg);
//          transform-origin: top left;
//         ",
//         $x,
//         $y,
//         $w,
//         $h,
//         $s['fontFamily'] ?? 'Inter',
//         $s['fontSize'] ?? 14,
//         $s['fontWeight'] ?? 400,
//         $italic,
//         $underline,
//         $s['color'] ?? '#000',
//         $s['textAlign'] ?? 'left',
//         $opacity,
//         $rotation
//     );
// }

function styleFromElement(array $el): string
{
    $s = $el['style'] ?? [];

    $x = $el['position']['x'] ?? 0;
    $y = $el['position']['y'] ?? 0;

    $w = $el['size']['width'] ?? 0;
    $h = $el['size']['height'] ?? 0;

    $rotation = $el['rotation'] ?? 0;
    $opacity = $el['opacity'] ?? 1;

    $italic = !empty($s['italic']) ? 'italic' : 'normal';
    $underline = !empty($s['underline']) ? 'underline' : 'none';
    $line_height = $el['type'] === 'list' ? 1 : 0.5;
    $base = sprintf(
        "position:absolute;
         left:%dpx;
         top:%dpx;
         width:%dpx;
            box-size: border-box;
         font-family:'%s';
         font-size:%dpx;
         font-weight:%d;
         font-style:%s;
         text-decoration:%s;
         color:%s;
         text-align:%s;

         opacity:%s;

         white-space:pre-wrap;
         line-height:{$line_height};

         transform: rotate(%ddeg);
         transform-origin: top left;
        ",
        $x,
        $y,
        $w,
        $s['fontFamily'] ?? 'Inter',
        $s['fontSize'] ?? 14,
        $s['fontWeight'] ?? 400,
        $italic,
        $underline,
        $s['color'] ?? '#000',
        $s['textAlign'] ?? 'left',
        $opacity,
        $rotation
    );

    // 💡 REGRA CRÍTICA:
    // Somente aplicar height fixa para elementos NÃO texto

    if (($el['type'] ?? '') !== 'text') {
        $base .= sprintf(" height:%dpx;", $h);
    }

    return $base;
}



if (! function_exists('renderListTree')) {

    function renderListTree(array $el, array $data): string
    {
        $content = resolveDynamic($el['content'] ?? '', $data);
        $tree = parseIndentedTreePHP($content);

        $style = styleFromElement($el);

        return '
    <div class="element" style="' . $style . '">
        ' . renderNodesPHP($tree) . '
    </div>';
    }

    function parseIndentedTree(string $text): array
    {
        $lines = array_filter(
            explode("\n", $text),
            fn($l) => trim($l) !== ''
        );

        $root = [];
        $stack = [];

        foreach ($lines as $line) {
            preg_match('/^ */', $line, $m);
            $level = intdiv(strlen($m[0]), 2);

            $node = [
                'text' => trim($line),
                'children' => []
            ];

            while ($stack && $stack[count($stack) - 1]['level'] >= $level) {
                array_pop($stack);
            }

            if (!$stack) {
                $root[] = $node;
                $stack[] = ['level' => $level, 'node' => &$root[array_key_last($root)]];
            } else {
                $parent = &$stack[count($stack) - 1]['node'];
                $parent['children'][] = $node;
                $stack[] = [
                    'level' => $level,
                    'node' => &$parent['children'][array_key_last($parent['children'])]
                ];
            }
        }

        return $root;
    }

    function renderListNodes(array $nodes, array $el, array $data): string
    {
        $style = styleFromElement($el);

        $html = "<ol class='editor-index-list'>";

        foreach ($nodes as $node) {
            $html .= "<li>";
            $html .= e(resolveDynamic($node['text'], $data));

            if (!empty($node['children'])) {
                $html .= renderListNodes($node['children'], $el, $data);
            }

            $html .= "</li>";
        }

        $html .= "</ol>";

        return "<div style=\"$style\">$html</div>";
    }
}

function parseIndentedTreePHP(string $text): array
{
    $lines = array_values(array_filter(
        preg_split('/\r\n|\r|\n/', $text),
        fn($l) => trim($l) !== ''
    ));

    $root = [];
    $stack = [];

    foreach ($lines as $line) {
        preg_match('/^(\s*)/', $line, $m);
        $spaces = strlen($m[1] ?? '');
        $level = intdiv($spaces, 2);

        $node = [
            'text' => trim($line),
            'children' => [],
        ];

        if ($level === 0) {
            $root[] = $node;
            $stack = [&$root[array_key_last($root)]];
            continue;
        }

        while (count($stack) > $level) {
            array_pop($stack);
        }

        $parent = &$stack[array_key_last($stack)];
        $parent['children'][] = $node;

        $stack[] = &$parent['children'][array_key_last($parent['children'])];
    }

    return $root;
}

function renderNodesPHP(array $nodes): string
{
    $html = '<ol class="lista-hierarquica">';

    foreach ($nodes as $node) {
        $html .= '<li>' . e($node['text']);

        if (!empty($node['children'])) {
            $html .= renderNodesPHP($node['children']);
        }

        $html .= '</li>';
    }

    $html .= '</ol>';

    return $html;
}
