<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <title>Reporte de Tickets — Alcaldía de San Martín</title>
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
            font-size: 10.5px;
            line-height: 1.45;
            color: #1a1a1a;
        }

        /* ── HEADER ── */
        .header {
            text-align: center;
            margin-bottom: 14px;
            padding-bottom: 10px;
            border-bottom: 3px solid #1a6b2f;
        }

        .header .logo-wrap {
            margin-bottom: 6px;
        }

        .header .logo-wrap img {
            max-height: 56px;
        }

        .header h1 {
            color: #1a6b2f;
            font-size: 17px;
            font-weight: bold;
            letter-spacing: 0.3px;
            margin-bottom: 2px;
        }

        .header h2 {
            color: #2e7d32;
            font-size: 12px;
            font-weight: normal;
            margin-bottom: 3px;
        }

        .header .doc-title {
            color: #555;
            font-size: 10px;
            letter-spacing: 0.5px;
            text-transform: uppercase;
        }

        /* ── INFO BOX ── */
        .info-box {
            background: #f1f8f2;
            border-left: 4px solid #2e7d32;
            padding: 8px 10px;
            margin-bottom: 12px;
            font-size: 10px;
        }

        .info-box strong {
            color: #1a6b2f;
        }

        /* ── STATS ── */
        .stats-grid {
            display: table;
            width: 100%;
            border-collapse: separate;
            border-spacing: 5px;
            margin-bottom: 14px;
        }

        .stat-item {
            display: table-cell;
            background: #f1f8f2;
            border: 1px solid #a5d6a7;
            padding: 9px 5px;
            text-align: center;
            border-radius: 4px;
        }

        .stat-item .num {
            font-size: 20px;
            font-weight: bold;
            color: #1a6b2f;
        }

        .stat-item .lbl {
            font-size: 8.5px;
            color: #555;
            margin-top: 2px;
        }

        /* ── MAIN TABLE ── */
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
        }

        thead {
            background: #2e7d32;
            color: #fff;
        }

        th {
            padding: 7px 5px;
            text-align: left;
            font-size: 9.5px;
            font-weight: bold;
        }

        td {
            padding: 6px 5px;
            border-bottom: 1px solid #d4e8d5;
            font-size: 10px;
            vertical-align: top;
        }

        tbody tr:nth-child(even) {
            background: #f6faf6;
        }

        /* ── BADGES ── */
        .badge {
            display: inline-block;
            padding: 2px 5px;
            border-radius: 3px;
            font-size: 8.5px;
            font-weight: bold;
        }

        .badge-alta {
            background: #fde8e8;
            color: #b71c1c;
        }

        .badge-urgente {
            background: #fce4ec;
            color: #880e4f;
        }

        .badge-media {
            background: #fff8e1;
            color: #e65100;
        }

        .badge-baja {
            background: #e8f5e9;
            color: #1b5e20;
        }

        .badge-resuelto {
            background: #e8f5e9;
            color: #1b5e20;
        }

        .badge-cerrado {
            background: #e0e0e0;
            color: #212121;
        }

        .badge-cerrado-def {
            background: #311b92;
            color: #fff;
        }

        .badge-proceso {
            background: #e3f2fd;
            color: #0d47a1;
        }

        .badge-abierto {
            background: #fff8e1;
            color: #e65100;
        }

        /* ── SECTION TITLE ── */
        .section-title {
            background: #e8f5e9;
            color: #1a6b2f;
            font-weight: bold;
            padding: 7px 10px;
            margin: 14px 0 8px;
            border-left: 4px solid #2e7d32;
            font-size: 10.5px;
        }

        /* ── MINI TABLE ── */
        .mini-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
        }

        .mini-table th {
            background: #388e3c;
            color: #fff;
            padding: 5px 8px;
            font-size: 9px;
        }

        .mini-table td {
            padding: 5px 8px;
            border-bottom: 1px solid #c8e6c9;
            font-size: 9.5px;
        }

        .mini-table tbody tr:nth-child(even) {
            background: #f1f8f2;
        }

        /* ── TICKET DETAIL CARD (lista compacta) ── */
        .ticket-detail-card {
            border: 1px solid #c8e6c9;
            border-radius: 4px;
            margin-bottom: 12px;
            page-break-inside: avoid;
        }

        .ticket-detail-header {
            background: #e8f5e9;
            border-bottom: 1px solid #c8e6c9;
            padding: 6px 10px;
            font-weight: bold;
            font-size: 10.5px;
            color: #1a6b2f;
        }

        .ticket-detail-body {
            padding: 8px 10px;
        }

        .intervencion-block {
            margin-bottom: 10px;
            padding-bottom: 8px;
            border-bottom: 1px dashed #d4e8d5;
        }

        .intervencion-block:last-child {
            border-bottom: none;
            margin-bottom: 0;
        }

        .interv-meta {
            font-size: 9.5px;
            color: #444;
            margin-bottom: 4px;
        }

        .interv-desc {
            font-size: 10px;
            color: #222;
            margin-bottom: 6px;
        }

        /* ── IMAGES ── */
        .img-row {
            display: table;
            width: 100%;
            border-spacing: 6px;
            border-collapse: separate;
        }

        .img-cell {
            display: table-cell;
            width: 22%;
            vertical-align: top;
            text-align: center;
        }

        .img-cell img {
            width: 100%;
            max-height: 90px;
            object-fit: cover;
            border: 1px solid #c8e6c9;
            border-radius: 3px;
        }

        .img-cell p {
            font-size: 7.5px;
            color: #777;
            margin-top: 2px;
            word-break: break-all;
        }

        /* ── FOOTER ── */
        .footer {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            text-align: center;
            font-size: 8.5px;
            color: #555;
            padding-top: 6px;
            border-top: 1px solid #c8e6c9;
            background: #fff;
        }

        .hash-box {
            background: #f1f8f2;
            border: 1px solid #a5d6a7;
            padding: 5px 10px;
            margin-top: 4px;
            border-radius: 3px;
            font-family: 'Courier New', monospace;
            font-size: 7.5px;
            word-break: break-all;
        }
    </style>
</head>

<body>

    {{-- HEADER --}}
    <div class="header">
        @if (file_exists(public_path('images/logo.png')))
            <div class="logo-wrap">
                <img src="data:image/png;base64,{{ base64_encode(file_get_contents(public_path('images/logo.png'))) }}"
                    alt="Logo">
            </div>
        @endif
        <h1>Alcaldía de San Martín</h1>
        <h2>Gestión de Tecnologías de la Información</h2>
        <p class="doc-title">Reporte de Tickets de Soporte Técnico</p>
    </div>

    {{-- INFO --}}
    <div class="info-box">
        <p>
            <strong>Generado por:</strong> {{ $generadoPor }}
            &nbsp;&nbsp;
            <strong>Fecha:</strong> {{ $fechaGen }}
        </p>
        @if ($fechaInicioF !== 'N/A' || $fechaFinF !== 'N/A')
            <p><strong>Período:</strong> {{ $fechaInicioF }} — {{ $fechaFinF }}</p>
        @endif
    </div>

    {{-- STATS --}}
    @php
        $total = $registros->count();
        $resueltos = $registros->whereIn('estado', ['Resuelto', 'Cerrado', 'Cerrado Definitivamente'])->count();
        $abiertos = $registros->whereIn('estado', ['Abierto', 'En Progreso'])->count();
        $tasa = $total > 0 ? round(($resueltos / $total) * 100, 1) : 0;
    @endphp

    <div class="stats-grid">
        <div class="stat-item">
            <div class="num">{{ $total }}</div>
            <div class="lbl">Total Tickets</div>
        </div>
        <div class="stat-item">
            <div class="num" style="color:#1b5e20;">{{ $resueltos }}</div>
            <div class="lbl">Resueltos/Cerrados</div>
        </div>
        <div class="stat-item">
            <div class="num" style="color:#e65100;">{{ $abiertos }}</div>
            <div class="lbl">Abiertos</div>
        </div>
        <div class="stat-item">
            <div class="num" style="color:#0d47a1;">{{ $tasa }}%</div>
            <div class="lbl">Tasa de Resolución</div>
        </div>
    </div>

    {{-- TABLA RESUMEN DE TICKETS --}}
    <div class="section-title">Listado de Tickets</div>
    <table>
        <thead>
            <tr>
                <th style="width:5%;">#</th>
                <th style="width:28%;">Asunto</th>
                <th style="width:15%;">Solicitante</th>
                <th style="width:17%;">Técnico</th>
                <th style="width:11%;">Prioridad</th>
                <th style="width:13%;">Estado</th>
                <th style="width:11%;">Fecha</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($registros as $ticket)
                <tr>
                    <td>{{ $ticket->id }}</td>
                    <td>{{ \Illuminate\Support\Str::limit($ticket->titulo ?? ($ticket->descripcion ?? '—'), 48) }}</td>
                    <td>{{ $ticket->solicitante->name ?? '—' }}</td>
                    <td>{{ $ticket->tecnico->name ?? 'Sin asignar' }}</td>
                    <td>
                        @php $p = $ticket->prioridad ?? 'Media'; @endphp
                        @if ($p === 'Urgente')
                            <span class="badge badge-urgente">Urgente</span>
                        @elseif ($p === 'Alta')
                            <span class="badge badge-alta">Alta</span>
                        @elseif ($p === 'Media')
                            <span class="badge badge-media">Media</span>
                        @else
                            <span class="badge badge-baja">Baja</span>
                        @endif
                    </td>
                    <td>
                        @php $e = $ticket->estado ?? ''; @endphp
                        @if ($e === 'Cerrado Definitivamente')
                            <span class="badge badge-cerrado-def">Cerrado Def.</span>
                        @elseif (in_array($e, ['Resuelto', 'Cerrado']))
                            <span class="badge badge-resuelto">{{ $e }}</span>
                        @elseif ($e === 'En Progreso')
                            <span class="badge badge-proceso">En Progreso</span>
                        @elseif ($e === 'Abierto')
                            <span class="badge badge-abierto">Abierto</span>
                        @else
                            <span class="badge badge-cerrado">{{ $e }}</span>
                        @endif
                    </td>
                    <td>{{ \Carbon\Carbon::parse($ticket->created_at)->format('d/m/Y') }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    {{-- DISTRIBUCIÓN POR PRIORIDAD --}}
    @if (!empty($porPrioridad) && count($porPrioridad) > 0)
        <div class="section-title">Distribución por Prioridad</div>
        <table class="mini-table">
            <thead>
                <tr>
                    <th>Prioridad</th>
                    <th>Cantidad</th>
                    <th>% del total</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($porPrioridad as $prioridad => $cantidad)
                    <tr>
                        <td>{{ $prioridad ?: 'Sin prioridad' }}</td>
                        <td>{{ $cantidad }}</td>
                        <td>{{ $total > 0 ? round(($cantidad / $total) * 100, 1) : 0 }}%</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif

    {{-- RENDIMIENTO POR TÉCNICO --}}
    @if (!empty($porTecnico) && count($porTecnico) > 0)
        <div class="section-title">Rendimiento por Técnico</div>
        <table class="mini-table">
            <thead>
                <tr>
                    <th>Técnico</th>
                    <th>Tickets asignados</th>
                    <th>% del total</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($porTecnico as $tecnicoNombre => $cantidad)
                    <tr>
                        <td>{{ $tecnicoNombre ?: 'Sin asignar' }}</td>
                        <td>{{ $cantidad }}</td>
                        <td>{{ $total > 0 ? round(($cantidad / $total) * 100, 1) : 0 }}%</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif

    {{-- DETALLE POR TICKET: INTERVENCIONES + FOTOS (solo tickets con intervenciones) --}}
    @php
        $ticketsConIntervencion = $registros->filter(fn($t) => $t->intervenciones->count() > 0);
    @endphp

    @if ($ticketsConIntervencion->count() > 0)
        <div class="section-title">Intervenciones Realizadas por Ticket</div>

        @foreach ($ticketsConIntervencion as $ticket)
            <div class="ticket-detail-card">
                <div class="ticket-detail-header">
                    Ticket #{{ $ticket->id }} — {{ $ticket->titulo ?? ($ticket->descripcion ?? '—') }}
                    &nbsp;|&nbsp; Técnico: {{ $ticket->tecnico->name ?? 'Sin asignar' }}
                    &nbsp;|&nbsp; Estado: {{ $ticket->estado }}
                </div>
                <div class="ticket-detail-body">
                    @foreach ($ticket->intervenciones as $interv)
                        <div class="intervencion-block">
                            {{-- Meta --}}
                            <p class="interv-meta">
                                <strong>Equipo:</strong>
                                {{ $interv->equipo ? $interv->equipo->tipo . ' — ' . $interv->equipo->marca . ' ' . $interv->equipo->modelo : '—' }}
                                &nbsp;|&nbsp;
                                <strong>Fecha:</strong>
                                {{ \Carbon\Carbon::parse($interv->created_at)->format('d/m/Y H:i') }}
                                &nbsp;|&nbsp;
                                @php
                                    $tipos = [];
                                    if ($interv->tipo_intervencion['tipo_hardware'] ?? false) {
                                        $tipos[] = 'Hardware';
                                    }
                                    if ($interv->tipo_intervencion['tipo_software'] ?? false) {
                                        $tipos[] = 'Software';
                                    }
                                    if ($interv->tipo_intervencion['tipo_licencia'] ?? false) {
                                        $tipos[] = 'Licencia';
                                    }
                                @endphp
                                <strong>Tipo:</strong> {{ implode(', ', $tipos) ?: 'N/A' }}
                            </p>

                            {{-- Descripción --}}
                            <p class="interv-desc">{{ $interv->descripcion }}</p>

                            {{-- Oportunidad de mejora --}}
                            @if ($interv->tipo_intervencion['oportunidad_mejora'] ?? false)
                                <p style="font-size:9.5px;color:#555;font-style:italic;margin-bottom:5px;">
                                    <strong>Mejora:</strong>
                                    {{ $interv->tipo_intervencion['detalles_mejora'] ?? 'Sin detalles' }}
                                </p>
                            @endif

                            {{-- Evidencias fotográficas --}}
                            @php
                                $evidencias = $interv->getMedia('evidencias');
                            @endphp
                            @if ($evidencias->count() > 0)
                                <p style="font-size:9px;color:#1a6b2f;font-weight:bold;margin-bottom:5px;">
                                    Evidencias fotográficas ({{ $evidencias->count() }}):
                                </p>
                                <div class="img-row">
                                    @foreach ($evidencias->take(4) as $foto)
                                        <div class="img-cell">
                                            <img src="{{ $foto->getPath() }}" alt="Evidencia #{{ $loop->iteration }}">
                                            <p>{{ \Illuminate\Support\Str::limit($foto->file_name, 22) }}</p>
                                        </div>
                                    @endforeach
                                    {{-- Celdas vacías para alinear --}}
                                    @for ($i = $evidencias->take(4)->count(); $i < 4; $i++)
                                        <div class="img-cell"></div>
                                    @endfor
                                </div>
                                @if ($evidencias->count() > 4)
                                    <p style="font-size:8.5px;color:#777;margin-top:3px;">
                                        ... y {{ $evidencias->count() - 4 }} imagen(es) más
                                    </p>
                                @endif
                            @endif
                        </div>
                    @endforeach
                </div>
            </div>
        @endforeach
    @endif

    {{-- FOOTER --}}
    <div class="footer">
        <p>Documento generado por el Sistema GTI — Alcaldía de San Martín</p>
        <div class="hash-box">
            <strong>Hash de Autenticidad:</strong> {{ $hash }}
            &nbsp;|&nbsp;
            Verifique en: {{ config('app.url') }}/reportes/validar/{{ $hash }}
        </div>
    </div>

</body>

</html>
