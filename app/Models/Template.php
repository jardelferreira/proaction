<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;
use Maatwebsite\Excel\Concerns\SkipsEmptyRows;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Facades\Excel;
use Maatwebsite\Excel\Imports\HeadingRowFormatter;
use Spatie\Multitenancy\Models\Concerns\UsesLandlordConnection;

class Template extends Model
{
    /** @use HasFactory<\Database\Factories\TemplateFactory> */
    use HasFactory, UsesLandlordConnection;

    protected $fillable = ['name', 'schema',];

    protected $casts = [
        'schema' => 'array'
    ];

    public function extractVariables(): array
    {
        return collect()
            ->merge($this->extractFromElements($this->schema['elements'] ?? []))
            ->merge($this->extractFromElements($this->schema['backCoverElements'] ?? []))
            ->unique()
            ->values()
            ->all();
    }

    protected function extractFromElements(array $elements): array
    {
        return collect($elements)
            ->pluck('content')
            ->filter(fn($content) => is_string($content))
            ->flatMap(fn($text) => $this->extractFromText($text))
            ->all();
    }

    protected function extractFromText(string $text): array
    {
        preg_match_all('/{{\s*([^}]+)\s*}}/', $text, $matches);

        return collect($matches[1])
            ->map('trim')
            ->map(fn($var) => $this->normalizeVariableName($var))
            ->filter()
            ->all();
    }

    protected function normalizeVariableName(string $value): string
    {
        $value = trim($value);
        if (str_starts_with($value, '{{')) {
            $value = preg_replace('/^{{\s*/', '', $value);
        }
        if (str_ends_with($value, '}}')) {
            $value = preg_replace('/\s*}}$/', '', $value);
        }
        return trim($value);
    }

    public function filteredVariables(): Collection
    {
        return collect($this->extractVariables())
            ->map(fn($var) => is_string($var) ? $this->normalizeVariableName($var) : $var)
            ->filter(fn($var) => is_string($var) && $var !== '' && !str_starts_with($var, '#'))
            ->values();
    }

    public function filterFunctions($var)
    {
        return strpos($var, '#') === false;
    }

    protected function expectedHeaders(): array
    {
        return array_filter(
            $this->extractVariables(),
            [$this, 'filterFunctions']
        );
    }

    protected function fileHeaders($file): array
    {
        return $this->rowsSpreadsheetFile($file)
            ->first()
            ->keys()
            ->toArray();
    }

    public function getMissingHeaders($file): array
    {
        $expected = $this->expectedHeaders();
        $actual   = $this->fileHeaders($file);

        return array_values(array_diff($expected, $actual));
    }

    public function hasMissingHeaders($file): bool
    {
        return !empty($this->getMissingHeaders($file));
    }

    public function validateSpreadsheetRows($file): array
    {
        $rows = $this->rowsSpreadsheetFile($file);

        if ($rows->isEmpty()) {
            return [
                'valid' => false,
                'errors' => ['file' => 'A planilha está vazia.'],
            ];
        }

        $missingHeaders = $this->hasMissingHeaders($file);

        if ($missingHeaders) {
            return [
                'valid' => false,
                'errors' => ['headers.missing' => $this->getMissingHeaders($file)],
            ];
        }

        $variables = $this->expectedHeaders();
        // ---- Validação das linhas ----
        $errors = [];
        $absences = [];

        foreach ($variables as $variable) {
            $absences[$variable] = 0;
        }

        $cleanRows = collect();

        foreach ($rows as $index => $row) {
            $rowNumber = $index + 1;
            $rowData = (array) $row;

            if (empty($rowData)) {
                continue;
            }

            $clean = [];

            foreach ($variables as $variable) {
                $value = $rowData[$variable] ?? null;

                if (is_string($value)) {
                    $value = trim($value);
                }

                // if ($value === null || $value === '') {
                //     $errors["linha_{$rowNumber}.{$variable}"] =
                //         "O campo '{$variable}' está vazio na linha {$rowNumber}.";

                //     $absences[$variable]++;
                // }

                $clean[$variable] = $value;
            }

            $cleanRows->push($clean);
        }

        if (!empty($errors)) {
            return [
                'valid' => false,
                'errors' => [
                    'cells' => $errors,
                    'absences' => $absences,
                    'rows' => $rows,
                ],
            ];
        }

        return [
            'valid' => true,
            'data' => $cleanRows,
        ];
    }



    public function rowsSpreadsheetFile(UploadedFile $file): Collection
    {
        HeadingRowFormatter::default('none');

        $import = new class implements WithHeadingRow, SkipsEmptyRows {};

        $sheets = Excel::toCollection($import, $file);
        $rows = $sheets->first() ?? collect();

        return $rows;
    }

    public function getRouteKeyName()
    {
        return "name";
    }


    public function validateSpreadsheet($file): array
    {
        $missing = $this->hasMissingHeaders($file);

        if($missing){
         return [
            'valid' => false,
            'errors' => false,
            'headers' =>  $this->getMissingHeaders($file)];
        }

        $data = Excel::toArray([], $file)[0];
        $headers = array_shift($data);

        $validRows = collect();
        $errors = collect();

        foreach ($data as $rowIndex => $row) {
            $actualRowNumber = $rowIndex + 1;

            // Criar array associativo
            $rowData = array_combine($headers, $row);

            // Verificar se linha está vazia
            if (empty(array_filter($rowData))) {
                $errors->push([
                    'row' => $actualRowNumber,
                    'message' => "Linha {$actualRowNumber} está completamente vazia"
                ]);
                continue;
            }

            // Validar cada célula
            $rowErrors = [];
            foreach ($rowData as $key => $value) {
                if (is_null($value) || $value === '') {
                    $rowErrors[] = "Campo '{$key}' está vazio";
                }
            }

            if (!empty($rowErrors)) {
                $errors->push([
                    'row' => $actualRowNumber,
                    'data' => $rowData,
                    'errors' => $rowErrors
                ]);
            } else {
                $validRows->push($rowData);
            }
        }

        return [
            'valid_rows' => $validRows,
            'errors' => $errors,
            'valid' => !$errors->isNotEmpty()
        ];
    }
}
