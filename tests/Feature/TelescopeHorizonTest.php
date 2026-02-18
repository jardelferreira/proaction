<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Jobs\JobTest;
use Laravel\Telescope\EntryType;
use Laravel\Telescope\Telescope;
use Laravel\Telescope\Storage\EntryQueryOptions;

class TelescopeHorizonTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Telescope::startRecording();
    }

    public function test_telescope_records_job_processed_by_queue()
    {
        // Executa o Job (sync simula Horizon processando)
        JobTest::dispatch();

        // Força o flush dos dados
        Telescope::stopRecording();

        // Busca entradas de Job no Telescope
        $entries = new EntryQueryOptions([
            'type' => EntryType::JOB,
        ]);

        $this->assertNotEmpty(
            $entries,
            'O Telescope não registrou nenhum Job'
        );

        $this->assertTrue(
            collect($entries)->contains(
                fn($entry) =>
                str_contains($entry->content['name'], JobTest::class)
            ),
            'O Job não foi registrado pelo Telescope'
        );
    }
}
