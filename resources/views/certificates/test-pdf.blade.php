<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Teste Browsershot</title>

    <style>
        body {
            font-family: Arial, sans-serif;
        }

        .container {
            padding: 20px;
        }

        .box {
            border: 1px solid #ccc;
            padding: 15px;
            margin-bottom: 20px;
        }

        .bg-example {
            width: 100%;
            height: 150px;
            background-size: contain;
            background-repeat: no-repeat;
            border: 1px dashed #666;
        }

        img {
            max-width: 200px;
        }
    </style>
</head>
<body>

<div class="container">

    <h1>Teste de Imagens com Browsershot</h1>

    <div class="box">
        <h3>Imagem via asset()</h3>

        @php
            $imagePath = 'storage/templates/logo2.png';
        @endphp

        <p>URL gerada:</p>
        <code>{{ asset($imagePath) }}</code>

        <br><br>

        <img src="{{ asset($imagePath) }}">
    </div>


    <div class="box">
        <h3>Imagem Base64 (sempre funciona)</h3>

        @php
            $base64 = 'data:image/png;base64,' . base64_encode(file_get_contents(public_path($imagePath)));
        @endphp

        <img src="{{ $base64 }}">
    </div>


    <div class="box">
        <h3>Background com asset()</h3>

        <div class="bg-example"
             style="background-image:url('{{ asset($imagePath) }}');">
        </div>
    </div>


    <div class="box">
        <h3>Exemplo de caminho ERRADO (para você ver o erro)</h3>

        <p>Isso simula o problema que você estava tendo:</p>

        <img src="{{ public_path($imagePath) }}">
    </div>

</div>

</body>
</html>
