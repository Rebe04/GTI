<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <title>Reporte de Licencias de Software — Alcaldía de San Martín</title>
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

        .header h1 {
            color: #1a6b2f;
            font-size: 18px;
            margin-bottom: 4px;
        }

        .header h2 {
            color: #2e7d32;
            font-size: 13px;
            margin-bottom: 4px;
        }

        .header p {
            color: #888;
            font-size: 10px;
        }

        .info-box {
            background: #f1f8f2;
            padding: 10px;
            margin-bottom: 15px;
            border-left: 4px solid #2e7d32;
        }

        .info-box strong {
            color: #1a6b2f;
        }

        .stats-grid {
            display: table;
            width: 100%;
            margin-bottom: 15px;
            border-collapse: separate;
            border-spacing: 6px;
        }

        .stat-item {
            display: table-cell;
            background: #e8f5e9;
            border: 1px solid #a5d6a7;
            padding: 10px;
            text-align: center;
            border-radius: 4px;
        }

        .stat-item .num {
            font-size: 22px;
            font-weight: bold;
            color: #1a6b2f;
        }

        .stat-item .lbl {
            font-size: 9px;
            color: #666;
            margin-top: 2px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }

        thead {
            background: #2e7d32;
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
            vertical-align: top;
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

        .badge-volumen {
            background: #d4edda;
            color: #155724;
        }

        .badge-individual {
            background: #d1ecf1;
            color: #0c5460;
        }

        .badge-educacion {
            background: #fff3cd;
            color: #856404;
        }

        .badge-vence-pronto {
            background: #f8d7da;
            color: #721c24;
        }

        .badge-ok {
            background: #d4edda;
            color: #155724;
        }

        .equipos-list {
            font-size: 9px;
            color: #555;
        }

        .bar-container {
            background: #e9ecef;
            border-radius: 10px;
            height: 8px;
            width: 100%;
            margin-top: 3px;
        }

        .bar-fill {
            background: #2e7d32;
            border-radius: 10px;
            height: 8px;
        }

        .footer {
            position: fixed;
            bottom: 0;
            width: 100%;
            text-align: center;
            font-size: 9px;
            color: #666;
            padding-top: 8px;
            border-top: 1px solid #e0e0e0;
        }

        .hash-box {
            background: #fff3cd;
            padding: 6px 10px;
            margin-top: 6px;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
        }
    </style>
</head>

<body>

    <div class="header">
        @if (file_exists(public_path('images/logo.png')))
            <img src="data:image/png;base64,{{ base64_encode(file_get_contents(public_path('images/logo.png'))) }}"
                style="max-width:100px;margin-bottom:8px;" alt="Logo">
        @endif
        <h1>Alcaldía de San Martín</h1>
        <h2>Gestión de Tecnologías de la Información</h2>
        <p>REPORTE DE LICENCIAS DE SOFTWARE</p>
    </div>

    <div class="info-box">
        <p><strong>Generado por:</strong> {{ $generadoPor }} &nbsp;&nbsp; <strong>Fecha:</strong> {{ $fechaGen }}
        </p>
        <p><strong>Total de licencias:</strong> {{ $registros->count() }}</p>
    </div>

    @php
        $totalCupos = $registros->sum('cupos_totales');
        $totalUsados = $registros->sum(fn($l) => $l->equipos->count());
        $totalLibres = $totalCupos - $totalUsados;
        $hoy = \Carbon\Carbon::now();
    @endphp

    <div class="stats-grid">
        <div class="stat-item">
            <div class="num">{{ $registros->count() }}</div>
            <div class="lbl">Total Licencias</div>
        </div>
        <div class="stat-item">
            <div class="num" style="color:#155724;">{{ $totalCupos }}</div>
            <div class="lbl">Cupos Totales</div>
        </div>
        <div class="stat-item">
            <div class="num" style="color:#0c5460;">{{ $totalUsados }}</div>
            <div class="lbl">En Uso</div>
        </div>
        <div class="stat-item">
            <div class="num" style="color:#856404;">{{ $totalLibres }}</div>
            <div class="lbl">Disponibles</div>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width:25%;">Nombre / Software</th>
                <th style="width:12%;">Tipo</th>
                <th style="width:25%;">Uso de Cupos</th>
                <th style="width:15%;">Vencimiento</th>
                <th style="width:23%;">Equipos Asignados</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($registros as $licencia)
                @php
                    $usados = $licencia->equipos->count();
                    $totales = $licencia->cupos_totales ?? 0;
                    $porcentaje = $totales > 0 ? round(($usados / $totales) * 100) : 0;
                    $vence = $licencia->fecha_vencimiento ? \Carbon\Carbon::parse($licencia->fecha_vencimiento) : null;
                    $vencePronto = $vence && $vence->isFuture() && $vence->diffInDays($hoy) <= 30;
                    $vencida = $vence && $vence->isPast();
                @endphp
                <tr>
                    <td>
                        <strong>{{ $licencia->nombre }}</strong><br>
                        <span style="color:#666;font-size:9px;">{{ $licencia->fabricante ?? '' }}</span>
                    </td>
                    <td>
                        @if ($licencia->tipo === 'Volumen')
                            <span class="badge badge-volumen">Volumen</span>
                        @elseif($licencia->tipo === 'Individual')
                            <span class="badge badge-individual">Individual</span>
                        @else
                            <span class="badge badge-educacion">{{ $licencia->tipo }}</span>
                        @endif
                    </td>
                    <td>
                        <span style="font-size:10px;">{{ $usados }} / {{ $totales }} cupos
                            ({{ $porcentaje }}%)</span>
                        <div class="bar-container">
                            <div class="bar-fill" style="width:{{ min($porcentaje, 100) }}%;"></div>
                        </div>
                    </td>
                    <td>
                        @if ($vence)
                            @if ($vencida)
                                <span class="badge badge-vence-pronto">Vencida</span><br>
                            @elseif($vencePronto)
                                <span class="badge badge-vence-pronto">Vence pronto</span><br>
                            @else
                                <span class="badge badge-ok">Vigente</span><br>
                            @endif
                            <span style="font-size:9px;">{{ $vence->format('d/m/Y') }}</span>
                        @else
                            <span style="color:#999;">Perpetua</span>
                        @endif
                    </td>
                    <td class="equipos-list">
                        @foreach ($licencia->equipos->take(5) as $eq)
                            • {{ $eq->tipo }} – {{ $eq->marca }} {{ $eq->modelo }}<br>
                        @endforeach
                        @if ($licencia->equipos->count() > 5)
                            <em>... y {{ $licencia->equipos->count() - 5 }} más</em>
                        @endif
                        @if ($licencia->equipos->isEmpty())
                            <em style="color:#999;">Sin equipos asignados</em>
                        @endif
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        <p>Documento generado por el Sistema GTI — Municipalidad de San Martín</p>
        <div class="hash-box">
            <strong>Hash de Autenticidad:</strong> {{ $hash }} &nbsp;|&nbsp;
            <small>Verifique en: {{ config('app.url') }}/reportes/validar/{{ $hash }}</small>
        </div>
    </div>

</body>

</html>
