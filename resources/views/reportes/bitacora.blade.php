<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reporte de Bitácora de Intervenciones</title>
    <style>
        @page {
            size: letter portrait;
            margin: 18mm 15mm 22mm 15mm;
        }

        @page :first {}

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Arial', sans-serif;
            font-size: 11px;
            line-height: 1.4;
            color: #333;
        }

        .header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 3px solid #1a6b2f;
        }

        .logo {
            max-width: 120px;
            margin-bottom: 10px;
        }

        .header h1 {
            color: #1a6b2f;
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 4px;
        }

        .header h2 {
            color: #2e7d32;
            font-size: 13px;
            font-weight: normal;
            margin-bottom: 6px;
        }

        .header p {
            color: #555;
            font-size: 10px;
            font-weight: bold;
            letter-spacing: 0.5px;
        }

        .info-box {
            background: #f1f8e9;
            padding: 10px;
            margin-bottom: 15px;
            border-left: 4px solid #2e7d32;
        }

        .info-box strong {
            color: #1a6b2f;
        }

        .table-container {
            width: 100%;
            margin-bottom: 20px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }

        thead {
            background: #1a6b2f;
            color: white;
        }

        th {
            padding: 8px 5px;
            text-align: left;
            font-size: 10px;
            font-weight: bold;
        }

        td {
            padding: 6px 5px;
            border-bottom: 1px solid #e0e0e0;
            font-size: 10px;
        }

        tbody tr:nth-child(even) {
            background: #f8f9fa;
        }

        .badge {
            display: inline-block;
            padding: 2px 6px;
            border-radius: 3px;
            font-size: 9px;
            font-weight: bold;
        }

        .badge-success {
            background: #d4edda;
            color: #155724;
        }

        .badge-warning {
            background: #fff3cd;
            color: #856404;
        }

        .images-section {
            margin-top: 15px;
            page-break-inside: avoid;
        }

        .images-section h4 {
            color: #2e7d32;
            margin-bottom: 8px;
            font-size: 11px;
        }

        .image-grid {
            width: 100%;
            border-collapse: separate;
            border-spacing: 6px 6px;
        }

        .image-item {
            width: 33%;
            text-align: center;
            vertical-align: top;
            padding: 6px;
            border: 1px solid #ddd;
            background: #fafafa;
        }

        .image-item img {
            max-width: 100%;
            max-height: 130px;
            border: 1px solid #ccc;
        }

        .image-item p {
            font-size: 9px;
            color: #666;
            margin-top: 4px;
        }

        .footer {
            position: fixed;
            bottom: 0;
            width: 100%;
            text-align: center;
            font-size: 9px;
            color: #666;
            padding-top: 10px;
            border-top: 1px solid #e0e0e0;
        }

        .hash-verification {
            background: #fff3cd;
            padding: 8px;
            margin-top: 10px;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
        }

        .hash-verification strong {
            color: #856404;
        }

        .section-header {
            background: #e8f5e9;
            border-left: 4px solid #2e7d32;
            padding: 7px 10px;
            margin: 14px 0 6px;
            font-size: 11px;
            font-weight: bold;
            color: #1a6b2f;
        }

        .section-header span {
            font-weight: normal;
            color: #555;
            font-size: 10px;
            margin-left: 8px;
        }

        .page-break {
            page-break-after: always;
        }
    </style>
</head>

<body>
    <div class="header">
        @if (file_exists(public_path('images/logo.png')))
            <img src="data:image/png;base64,{{ base64_encode(file_get_contents(public_path('images/logo.png'))) }}"
                alt="Logo" class="logo">
        @endif
        <h1>Alcaldía de San Martín</h1>
        <h2>Gestión de Tecnologías de la Información</h2>
        <p>REPORTE DE BITÁCORA DE INTERVENCIONES</p>
    </div>

    <div class="info-box">
        <p><strong>Generado por:</strong> {{ $generadoPor }}</p>
        <p><strong>Fecha de generación:</strong> {{ $fechaGen }}</p>
        <p><strong>Período:</strong> {{ $fechaInicioF }} - {{ $fechaFinF }}</p>
        <p><strong>Total de registros:</strong> {{ $registros->count() }}
            &nbsp;&nbsp;|&nbsp;&nbsp;
            <strong>Agrupado por:</strong> {{ ($agrupar_por ?? 'tecnico') === 'equipo' ? 'Equipo' : 'Técnico' }}
        </p>
    </div>

    @php
        $agrupar = $agrupar_por ?? 'tecnico';
        if ($agrupar === 'equipo') {
            $grupos = $registros->groupBy(fn($r) => $r->equipo_id ?? 0);
        } else {
            $grupos = $registros->groupBy(fn($r) => $r->user_id ?? 0);
        }
    @endphp

    @foreach ($grupos as $grupoId => $items)
        @php $primero = $items->first(); @endphp

        @if ($agrupar === 'equipo')
            <div class="section-header">
                @if ($primero->equipo)
                    {{ $primero->equipo->tipo }} {{ $primero->equipo->marca }} {{ $primero->equipo->modelo }}
                    <span>Área: {{ $primero->equipo->area->nombre ?? 'N/A' }}</span>
                @else
                    Sin equipo asignado
                @endif
                <span>— {{ $items->count() }} intervención(es)</span>
            </div>
        @else
            <div class="section-header">
                Técnico: {{ $primero->user->name ?? 'Sin asignar' }}
                <span>— {{ $items->count() }} intervención(es)</span>
            </div>
        @endif

        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th style="width: 7%;">ID</th>
                        <th style="width: 12%;">Fecha</th>
                        @if ($agrupar === 'equipo')
                            <th style="width: 18%;">Técnico</th>
                        @else
                            <th style="width: 18%;">Equipo</th>
                        @endif
                        <th style="width: 35%;">Descripción</th>
                        <th style="width: 14%;">Tipo</th>
                        <th style="width: 14%;">Estado</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($items as $intervencion)
                        <tr>
                            <td>{{ $intervencion->id }}</td>
                            <td>{{ $intervencion->created_at->format('d/m/Y H:i') }}</td>
                            @if ($agrupar === 'equipo')
                                <td>{{ $intervencion->user->name ?? 'N/A' }}</td>
                            @else
                                <td>
                                    @if ($intervencion->equipo)
                                        {{ $intervencion->equipo->tipo }} {{ $intervencion->equipo->marca }}
                                        <br><small>{{ $intervencion->equipo->area->nombre ?? '' }}</small>
                                    @else
                                        N/A
                                    @endif
                                </td>
                            @endif
                            <td>{{ Str::limit($intervencion->descripcion, 90) }}</td>
                            <td>
                                @php
                                    $tipos = [];
                                    if ($intervencion->tipo_intervencion['tipo_hardware'] ?? false) {
                                        $tipos[] = 'HW';
                                    }
                                    if ($intervencion->tipo_intervencion['tipo_software'] ?? false) {
                                        $tipos[] = 'SW';
                                    }
                                    if ($intervencion->tipo_intervencion['tipo_licencia'] ?? false) {
                                        $tipos[] = 'LIC';
                                    }
                                @endphp
                                {{ implode(', ', $tipos) ?: 'N/A' }}
                                @if ($intervencion->tipo_intervencion['oportunidad_mejora'] ?? false)
                                    <br><span class="badge badge-warning">Mejora</span>
                                @endif
                            </td>
                            <td>
                                @if ($intervencion->ticket)
                                    <span class="badge badge-success">{{ $intervencion->ticket->estado ?? '' }}</span>
                                @else
                                    <span style="color:#aaa;">—</span>
                                @endif
                            </td>
                        </tr>
                        @if ($intervencion->tipo_intervencion['oportunidad_mejora'] ?? false)
                            <tr>
                                <td colspan="6" style="background: #fffbf0; padding: 8px;">
                                    <strong>[!] Oportunidad de Mejora:</strong>
                                    {{ $intervencion->tipo_intervencion['detalles_mejora'] ?? 'Sin detalles' }}
                                </td>
                            </tr>
                        @endif
                    @endforeach
                </tbody>
            </table>
        </div>
    @endforeach

    @if (($con_evidencias ?? false) && $registros->filter(fn($i) => $i->getMedia('evidencias')->count() > 0)->count() > 0)
        <div class="page-break"></div>
        <h3 style="color: #1a6b2f; margin-bottom: 15px;">Evidencias Fotográficas</h3>

        @foreach ($registros as $intervencion)
            @php $evidencias = $intervencion->getMedia('evidencias'); @endphp
            @if ($evidencias->count() > 0)
                <div class="images-section">
                    <h4>Intervención #{{ $intervencion->id }} - {{ $intervencion->created_at->format('d/m/Y') }}</h4>
                    <p style="margin-bottom: 8px; font-size: 10px;">{{ $intervencion->descripcion }}</p>
                    @php $chunked = $evidencias->chunk(3); @endphp
                    <table class="image-grid">
                        @foreach ($chunked as $fila)
                            <tr>
                                @foreach ($fila as $evidencia)
                                    <td class="image-item">
                                        <img src="{{ $evidencia->getPath() }}" alt="Evidencia">
                                        <p>{{ $evidencia->name }}</p>
                                    </td>
                                @endforeach
                                @for ($fill = $fila->count(); $fill < 3; $fill++)
                                    <td></td>
                                @endfor
                            </tr>
                        @endforeach
                    </table>
                </div>
            @endif
        @endforeach
    @endif

    <div class="footer">
        <p>Documento generado automáticamente por el Sistema de Gestión TI - GTI San Martín</p>
        <div class="hash-verification">
            <strong>Hash de Verificación:</strong> {{ $hash }}<br>
            <small>Valide este reporte en: {{ config('app.url') }}/validar/{{ $hash }}</small>
        </div>
    </div>

    <script type="text/php">
        if (isset($pdf)) {
            $font = $fontMetrics->get_font("Arial", "normal");
            $w = $pdf->get_width();
            $h = $pdf->get_height();
            $pdf->page_text($w / 2 - 38, $h - 24, "Página {PAGE_NUM} de {PAGE_COUNT}", $font, 8, [0.4, 0.4, 0.4]);
        }
    </script>
</body>

</html>
