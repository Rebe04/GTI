<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <title>Reporte de Inventario de Equipos — Alcaldía de San Martín</title>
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

        .badge-activo {
            background: #d4edda;
            color: #155724;
        }

        .badge-reparacion {
            background: #fff3cd;
            color: #856404;
        }

        .badge-baja {
            background: #f8d7da;
            color: #721c24;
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
        <p>REPORTE DE INVENTARIO DE EQUIPOS DE HARDWARE</p>
    </div>

    <div class="info-box">
        <p><strong>Generado por:</strong> {{ $generadoPor }} &nbsp;&nbsp; <strong>Fecha:</strong> {{ $fechaGen }}
        </p>
        <p><strong>Total de equipos:</strong> {{ $registros->count() }}</p>
    </div>

    @php
        $activos = $registros->where('estado', 'Activo')->count();
        $reparacion = $registros->where('estado', 'En Reparación')->count();
        $baja = $registros->where('estado', 'De Baja')->count();
    @endphp

    <div class="stats-grid">
        <div class="stat-item">
            <div class="num">{{ $registros->count() }}</div>
            <div class="lbl">Total Equipos</div>
        </div>
        <div class="stat-item">
            <div class="num" style="color:#155724;">{{ $activos }}</div>
            <div class="lbl">Activos</div>
        </div>
        <div class="stat-item">
            <div class="num" style="color:#856404;">{{ $reparacion }}</div>
            <div class="lbl">En Reparación</div>
        </div>
        <div class="stat-item">
            <div class="num" style="color:#721c24;">{{ $baja }}</div>
            <div class="lbl">De Baja</div>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width:5%;">ID</th>
                <th style="width:12%;">Tipo</th>
                <th style="width:18%;">Marca / Modelo</th>
                <th style="width:12%;">IP / MAC</th>
                <th style="width:15%;">Área</th>
                <th style="width:10%;">Estado</th>
                <th style="width:8%;">Intervenciones</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($registros as $equipo)
                <tr>
                    <td>{{ $equipo->id }}</td>
                    <td>{{ $equipo->tipo }}</td>
                    <td>{{ $equipo->marca }} {{ $equipo->modelo }}</td>
                    <td style="font-family:'Courier New',monospace;font-size:9px;">
                        {{ $equipo->ip_address ?? '—' }}<br>
                        {{ $equipo->mac_address ?? '—' }}
                    </td>
                    <td>{{ $equipo->area->nombre ?? '—' }}</td>
                    <td>
                        @if ($equipo->estado === 'Activo')
                            <span class="badge badge-activo">Activo</span>
                        @elseif($equipo->estado === 'En Reparación')
                            <span class="badge badge-reparacion">En Reparación</span>
                        @else
                            <span class="badge badge-baja">De Baja</span>
                        @endif
                    </td>
                    <td style="text-align:center;">{{ $equipo->intervenciones_count }}</td>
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
