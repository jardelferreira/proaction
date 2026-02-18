@php
$layout = $template->schema;
@endphp

<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
@vite(['resources/css/app.css'])
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Playfair+Display:wght@400;700&family=Great+Vibes&display=swap"
rel="stylesheet">
<style>
* {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
}
.element {
    position: absolute;
    white-space: pre-wrap;
    margin: 0 !important;
    padding: 0 !important;
}
body {
     margin: 0 !important;
    padding: 0 !important;
    line-height: 1 !important;
    /* background: #f3f4f6; */
}

/* ===== stage igual ao editor ===== */

.stage {
    width: 100%;
    display: flex;
    justify-content: center;
}

/* ===== canvas ===== */

.canvas {
    position: relative;
    overflow: hidden;
    background: white;
    box-shadow: 0 10px 30px rgba(0,0,0,0.08);
}

.canvas.no-bg {
    border: 2px solid #e5e7eb;
}

.element {
    position: absolute;
    white-space: pre-wrap;
}

/* ===== lista índice ===== */

.index-list {
    counter-reset: item;
    list-style: none;
    margin: 0;
    padding-left: 1.5rem;
}

.index-list li::before {
    counter-increment: item;
    content: counters(item,'.') '. ';
    font-weight: 600;
}
</style>
</head>

<body>

<div class="stage">

@php
$frontBg = parse_url($layout['backgroundImage'],PHP_URL_PATH) ?? null;
@endphp

<div class="canvas {{ !$frontBg ? 'no-bg' : '' }}"
style="
width: {{ $layout['width'] }}px;
height: {{ $layout['height'] }}px;

@if($frontBg)
background-image:url('{{ public_path($frontBg) }}');
background-size:cover;
background-position:center;
@else
background-color: {{ $layout['backgroundColor'] ?? '#ffffff' }};
@endif
">

@foreach(($layout['elements'] ?? []) as $el)

{{-- TEXT --}}
@if($el['type'] === 'text')
<div class="element" style="{{ styleFromElement($el) }}">
{!! nl2br(e(resolveDynamic($el['content'], $data))) !!}
</div>
@endif

{{-- LIST --}}
@if($el['type'] === 'list')
{!! renderListTree($el, $data) !!}
@endif

{{-- IMAGE --}}
@if($el['type'] === 'image')

@php
    $src = $el['src'];

    // Se for base64 (assinatura ou upload direto)
    $isBase64 = str_starts_with($src, 'data:image');

    $imageSrc = $isBase64
        ? $src
        : public_path(parse_url($src,PHP_URL_PATH));
@endphp

<img class="element"
    src="{{ $imageSrc }}"
    style="
    left:{{ $el['position']['x'] }}px;
    top:{{ $el['position']['y'] + ($isBase64 ? (int)($el['size']['height'] / 6) : 0) }}px;
    width:{{ $el['size']['width'] }}px;
    height:{{ $el['size']['height'] }}px;
    object-fit:{{ $el['objectFit'] ?? 'contain' }};
    opacity:{{ $el['opacity'] ?? 1 }};
">
@endif

{{-- SHAPE --}}
@if($el['type'] === 'shape')
@php
    $shapeStyle = styleFromElement($el);
    $shapeHeight = max(1, (int) (($el['size']['height'] ?? 2) / 10));
@endphp
<div class="element" style="{{ $shapeStyle }}">
    <div style="width:100%; height:{{ $shapeHeight }}px; background-color:{{ $el['style']['color'] ?? '#000' }};"></div>
    <div style="
        top: 0px;
        font-family:{{ $el['style']['fontFamily'] ?? 'Inter' }};
        font-size:{{ $el['style']['fontSize'] ?? 12 }}px;
        font-weight:{{ $el['style']['fontWeight'] ?? 500 }};
        color:{{ $el['style']['color'] ?? '#000' }};
        text-align:{{ $el['style']['textAlign'] ?? 'center' }};
    ">
        {{ resolveDynamic($el['content'] ?? 'Signature', $data) }}
    </div>
</div>
@endif

@if($el['type'] === 'list' && ($el['listStyle'] ?? '') === 'ordered')
    {!! renderListTree($el, $data) !!}
@endif


@endforeach

</div>
</div>

{{-- ===== BACK COVER ===== --}}

@if(!empty($layout['backCoverElements']))

<div style="page-break-after: always;"></div>

<div class="stage">

@php
$backBg = parse_url($layout['backCoverBackgroundImage'],PHP_URL_PATH) ?? null;
@endphp

<div class="canvas {{ !$backBg ? 'no-bg' : '' }}"
style="
width: {{ $layout['width'] }}px;
height: {{ $layout['height'] }}px;

@if($backBg)
background-image:url('{{ public_path($backBg) }}');
background-size:cover;
background-position:center;
@else
background-color: {{ $layout['backCoverBackgroundColor'] ?? '#fafafa' }};
@endif
">

@foreach($layout['backCoverElements'] as $el)

@if($el['type'] === 'text')
<div class="element" style="{{ styleFromElement($el) }}">
{!! nl2br(e(resolveDynamic($el['content'], $data))) !!}
</div>
@endif

@if($el['type'] === 'list')
{!! renderListTree($el, $data) !!}
@endif

@if($el['type'] === 'image')
<img class="element"
src="{{ public_path($el['src']) }}"
style="
left:{{ $el['position']['x'] }}px;
top:{{ $el['position']['y'] }}px;
width:{{ $el['size']['width'] }}px;
height:{{ $el['size']['height'] }}px;
object-fit:{{ $el['objectFit'] ?? 'contain' }};
opacity:{{ $el['opacity'] ?? 1 }};
">

@endif

@if($el['type'] === 'list' && ($el['listStyle'] ?? '') === 'ordered')
    {!! renderListTree($el, $data) !!}
@endif

@endforeach

</div>
</div>

@endif

</body>
</html>
