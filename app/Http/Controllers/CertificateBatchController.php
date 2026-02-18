<?php

namespace App\Http\Controllers;

use ZipArchive;
use App\Models\Template;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Spatie\Browsershot\Browsershot;
use Illuminate\Support\Facades\Storage;

class CertificateBatchController extends Controller
{
    public function generateBatchPdfs(Request $request, Template $template)
    {
        $request->validate([
            'valid_rows' => 'required|array|min:1',
            'valid_rows.*.student_name' => 'required|string',
            'valid_rows.*.certificate_id' => 'required|string',
        ]);

        $validRows = $request->input('valid_rows');

        if (!$template) {
            return response()->json([
                'success' => false,
                'message' => 'Template não encontrado'
            ], 404);
        }

        try {
            // Criar diretório temporário para os PDFs
            $tempDir = storage_path('app/temp/certificates_' . time());
            if (!file_exists($tempDir)) {
                mkdir($tempDir, 0755, true);
            }

            $pdfFiles = [];

            // Gerar PDF para cada registro válido
            foreach ($validRows as $index => $data) {
                $html = view('certificates.render', [
                    'template' => $template,
                    'data' => $data,
                ])->render();

                $pdf = Browsershot::html($html)
                    ->emulateMedia('screen')
                    ->setChromePath('/usr/bin/chromium')
                    ->noSandbox()
                    ->showBackground()
                    ->windowSize(
                        $template->schema['width'],
                        $template->schema['height']
                    )
                    ->paperSize(
                        $template->schema['width'] / 96,
                        $template->schema['height'] / 96,
                        'in'
                    )
                    ->margins(0, 0, 0, 0)
                    ->pdf();

                // Nome do arquivo: certificado_nome-do-aluno_id.pdf
                $fileName = $this->sanitizeFilename(
                    "certificado_{$data['student_name']}_{$data['certificate_id']}.pdf"
                );

                $filePath = $tempDir . '/' . $fileName;
                file_put_contents($filePath, $pdf);

                $pdfFiles[] = $filePath;
            }

            // Criar arquivo ZIP
            $zipFileName = 'certificados_' . date('Y-m-d_H-i-s') . '.zip';
            $zipFilePath = storage_path('app/temp/' . $zipFileName);

            $zip = new ZipArchive();
            if ($zip->open($zipFilePath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
                throw new \Exception('Não foi possível criar o arquivo ZIP');
            }

            // Adicionar todos os PDFs ao ZIP
            foreach ($pdfFiles as $pdfFile) {
                $zip->addFile($pdfFile, basename($pdfFile));
            }

            $zip->close();

            // Fazer download do ZIP
            return response()->download($zipFilePath, $zipFileName)->deleteFileAfterSend(true);

        } catch (\Exception $e) {
            // Limpar arquivos temporários em caso de erro
            $this->cleanupTempFiles($tempDir ?? null);

            return response()->json([
                'success' => false,
                'message' => 'Erro ao gerar certificados: ' . $e->getMessage()
            ], 500);
        } finally {
            // Agendar limpeza dos arquivos temporários após 1 hora
            if (isset($tempDir)) {
                $this->scheduleTempCleanup($tempDir);
            }
        }
    }

    /**
     * Sanitizar nome do arquivo
     */
    private function sanitizeFilename(string $filename): string
    {
        // Remover caracteres especiais e espaços
        $filename = preg_replace('/[^A-Za-z0-9_\-.]/', '_', $filename);
        // Remover underscores duplicados
        $filename = preg_replace('/_+/', '_', $filename);

        return $filename;
    }

    /**
     * Limpar arquivos temporários
     */
    private function cleanupTempFiles(?string $directory): void
    {
        if ($directory && file_exists($directory)) {
            $files = glob($directory . '/*');
            foreach ($files as $file) {
                if (is_file($file)) {
                    unlink($file);
                }
            }
            rmdir($directory);
        }
    }

    /**
     * Agendar limpeza de arquivos temporários
     */
    private function scheduleTempCleanup(string $directory): void
    {
        // Usar dispatch para executar após o response
        register_shutdown_function(function () use ($directory) {
            sleep(5); // Aguardar 5 segundos antes de limpar
            $this->cleanupTempFiles($directory);
        });
    }

    /**
     * Alternativa: Gerar e retornar o ZIP diretamente na resposta
     */
    public function generateBatchPdfsStream(Request $request, Template $template)
    {
        $request->validate([
            'valid_rows' => 'required|array|min:1',
        ]);

        $validRows = $request->input('valid_rows');

        $zipFileName = 'certificados_' . date('Y-m-d_H-i-s') . '.zip';

        return response()->streamDownload(function () use ($validRows, $template) {
            $zip = new ZipArchive();
            $tempZip = tempnam(sys_get_temp_dir(), 'zip');

            if ($zip->open($tempZip, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
                throw new \Exception('Não foi possível criar o ZIP');
            }

            foreach ($validRows as $index => $data) {
                $html = view('certificates.render', [
                    'template' => $template,
                    'data' => $data,
                ])->render();

                $pdf = Browsershot::html($html)
                    ->emulateMedia('screen')
                    ->setChromePath('/usr/bin/chromium')
                    ->noSandbox()
                    ->showBackground()
                    ->windowSize(
                        $template->schema['width'],
                        $template->schema['height']
                    )
                    ->paperSize(
                        $template->schema['width'] / 96,
                        $template->schema['height'] / 96,
                        'in'
                    )
                    ->margins(0, 0, 0, 0)
                    ->pdf();

                $fileName = $this->sanitizeFilename(
                    "certificado_{$data['student_name']}_{$data['certificate_id']}.pdf"
                );

                $zip->addFromString($fileName, $pdf);
            }

            $zip->close();

            echo file_get_contents($tempZip);
            unlink($tempZip);

        }, $zipFileName, [
            'Content-Type' => 'application/zip',
        ]);
    }

    /**
     * Gerar com progresso (para muitos certificados)
     */
    public function generateBatchPdfsWithProgress(Request $request)
    {
        $request->validate([
            'valid_rows' => 'required|array|min:1',
        ]);

        $validRows = collect($request->input('valid_rows'));
        $template = Template::first();

        $batchId = uniqid('batch_', true);
        $tempDir = storage_path("app/temp/batch_{$batchId}");
        mkdir($tempDir, 0755, true);

        // Processar em chunks para não sobrecarregar a memória
        $validRows->chunk(10)->each(function ($chunk, $chunkIndex) use ($template, $tempDir) {
            foreach ($chunk as $index => $data) {
                try {
                    $html = view('certificates.render', [
                        'template' => $template,
                        'data' => $data,
                    ])->render();

                    $pdf = Browsershot::html($html)
                        ->emulateMedia('screen')
                        ->setChromePath('/usr/bin/chromium')
                        ->noSandbox()
                        ->showBackground()
                        ->windowSize(
                            $template->schema['width'],
                            $template->schema['height']
                        )
                        ->paperSize(
                            $template->schema['width'] / 96,
                            $template->schema['height'] / 96,
                            'in'
                        )
                        ->margins(0, 0, 0, 0)
                        ->pdf();

                    $fileName = $this->sanitizeFilename(
                        "certificado_{$data['student_name']}_{$data['certificate_id']}.pdf"
                    );

                    file_put_contents($tempDir . '/' . $fileName, $pdf);

                } catch (\Exception $e) {
                    Log::error("Erro ao gerar certificado: " . $e->getMessage(), [
                        'data' => $data
                    ]);
                }
            }
        });

        // Criar ZIP
        $zipFileName = "certificados_{$batchId}.zip";
        $zipFilePath = storage_path('app/temp/' . $zipFileName);

        $zip = new ZipArchive();
        $zip->open($zipFilePath, ZipArchive::CREATE | ZipArchive::OVERWRITE);

        $files = glob($tempDir . '/*.pdf');
        foreach ($files as $file) {
            $zip->addFile($file, basename($file));
        }

        $zip->close();

        // Limpar PDFs individuais
        $this->cleanupTempFiles($tempDir);

        return response()->download($zipFilePath, $zipFileName)->deleteFileAfterSend(true);
    }
}
