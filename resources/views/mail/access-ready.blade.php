<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6">

    <h2>Olá! 🎉</h2>

    <p>
        O cadastro da instituição <strong>{{ $tenantName }}</strong>
        foi concluído com sucesso.
    </p>

    <p>
        Seu ambiente já está disponível e você pode acessar a plataforma
        através do link abaixo:
    </p>

    <p style="margin: 20px 0">
        <a href="{{ $accessUrl }}"
           style="
                display: inline-block;
                padding: 12px 20px;
                background-color: #2563eb;
                color: #ffffff;
                text-decoration: none;
                border-radius: 6px;
           ">
            Acessar plataforma
        </a>
    </p>

    <p>
        Caso o botão não funcione, copie e cole o link no navegador:
    </p>

    <p>{{ $accessUrl }}</p>

    <p style="margin-top: 30px">
        Bons estudos!<br>
        <strong>Equipe {{ config('app.name') }}</strong>
    </p>

</body>
</html>
