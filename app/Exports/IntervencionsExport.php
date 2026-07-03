<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class IntervencionsExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithColumnWidths
{
    protected $intervenciones;

    public function __construct($intervenciones)
    {
        $this->intervenciones = $intervenciones;
    }

    public function collection()
    {
        return $this->intervenciones;
    }

    public function headings(): array
    {
        return [
            'ID',
            'Fecha',
            'Equipo',
            'Área',
            'Técnico',
            'Descripción',
            'Tipo Hardware',
            'Tipo Software',
            'Tipo Licencia',
            'Oportunidad Mejora',
            'Detalles Mejora',
            'Ticket ID',
        ];
    }

    public function map($intervencion): array
    {
        $tipoIntervencion = $intervencion->tipo_intervencion ?? [];

        return [
            $intervencion->id,
            $intervencion->created_at->format('d/m/Y H:i'),
            $intervencion->equipo
                ? "{$intervencion->equipo->tipo} {$intervencion->equipo->marca} {$intervencion->equipo->modelo}"
                : 'N/A',
            $intervencion->equipo->area->nombre ?? 'N/A',
            $intervencion->user->name ?? 'N/A',
            $intervencion->descripcion,
            $tipoIntervencion['tipo_hardware'] ?? false ? 'Sí' : 'No',
            $tipoIntervencion['tipo_software'] ?? false ? 'Sí' : 'No',
            $tipoIntervencion['tipo_licencia'] ?? false ? 'Sí' : 'No',
            $tipoIntervencion['oportunidad_mejora'] ?? false ? 'Sí' : 'No',
            $tipoIntervencion['detalles_mejora'] ?? '',
            $intervencion->ticket_id ?? 'N/A',
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true, 'size' => 12],
                'fill' => [
                    'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '4F46E5']
                ],
                'font' => ['color' => ['rgb' => 'FFFFFF'], 'bold' => true],
            ],
        ];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 8,
            'B' => 18,
            'C' => 30,
            'D' => 20,
            'E' => 25,
            'F' => 50,
            'G' => 14,
            'H' => 14,
            'I' => 14,
            'J' => 18,
            'K' => 40,
            'L' => 12,
        ];
    }
}
