<?php

namespace App\Http\Controllers;

use App\Models\Intervencion;
use App\Models\Equipo;
use App\Models\Licencia;
use App\Models\Ticket;
use App\Models\User;
use App\Models\Area;
use App\Models\Configuracion;
use App\Models\ReporteGenerado;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Barryvdh\DomPDF\Facade\Pdf;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\IntervencionsExport;
use Carbon\Carbon;

class ReporteController extends Controller
{
    /**
     * Muestra la interfaz de reportes
     */
    public function index()
    {
        $user = auth()->user();
        $roles = $user->getRoleNames();
        $isAdmin   = $roles->contains('SuperAdmin');
        $isTecnico = $roles->contains('Tecnico');
        $isUsuario = !$isAdmin && !$isTecnico;

        $tecnicos = $isAdmin
            ? User::role(['Tecnico', 'SuperAdmin'])
                ->select('id', 'name', 'email')
                ->orderBy('name')
                ->get()
            : collect();

        $areas = $isAdmin
            ? Area::orderBy('nombre')->get()
            : collect();

        // El técnico puede filtrar por equipo en sus propias intervenciones;
        // el usuario normal ve sus propios tickets/intervenciones pero no necesita
        // lista de todos los equipos. El inventario completo es solo para admins.
        $equipos = $isAdmin
            ? Equipo::with('area')->orderBy('tipo')->orderBy('marca')
                ->get(['id', 'tipo', 'marca', 'modelo', 'area_id'])
            : collect();

        return Inertia::render('Reportes/Index', [
            'isAdmin'   => $isAdmin,
            'isTecnico' => $isTecnico,
            'isUsuario' => $isUsuario,
            'tecnicos'  => $tecnicos,
            'areas'     => $areas,
            'equipos'   => $equipos,
        ]);
    }

    /**
     * Genera el reporte en PDF según el núcleo seleccionado
     */
    public function generarPDF(Request $request)
    {
        $validated = $request->validate([
            'nucleo'          => 'required|in:intervenciones,inventario,licencias,tickets',
            'fecha_desde'     => 'nullable|date',
            'fecha_hasta'     => 'nullable|date|after_or_equal:fecha_desde',
            'tecnico_id'      => 'nullable|exists:users,id',
            'area_id'         => 'nullable|exists:areas,id',
            'con_evidencias'  => 'nullable|string',
            'estado_equipo'   => 'nullable|string',
            'prioridad_ticket'=> 'nullable|string',
            'estado_ticket'   => 'nullable|string',
            'tipo_licencia'   => 'nullable|string',
            'equipo_id'       => 'nullable|integer|exists:equipos,id',
            'agrupar_por'     => 'nullable|string|in:tecnico,equipo',
        ]);

        $user = auth()->user();
        $hash = ReporteGenerado::generarHash($user->id);
        $nucleo = $validated['nucleo'];

        [$datos, $descripcion, $nombreArchivo, $vista, $totalRegistros] =
            $this->buildReportData($nucleo, $validated, $user, $hash);

        ReporteGenerado::create([
            'user_id'          => $user->id,
            'hash_verificacion'=> $hash,
            'tipo'             => 'pdf',
            'nombre_archivo'   => $nombreArchivo,
            'filtros'          => $validated,
            'descripcion'      => $descripcion,
            'fecha_inicio'     => $validated['fecha_desde'] ?? null,
            'fecha_fin'        => $validated['fecha_hasta'] ?? null,
            'total_registros'  => $totalRegistros,
        ]);

        // Identidad de la entidad para encabezado/pie de todas las plantillas
        $branding = Configuracion::branding();
        $datos['institucion']  = $branding['nombre'];
        $datos['areaTi']       = $branding['area_ti'];
        $datos['escudoBase64'] = Configuracion::escudoDataUri();

        $pdf = Pdf::loadView($vista, $datos)
                  ->setPaper('letter', 'portrait')
                  ->setOption('enable-local-file-access', true);

        return $pdf->stream($nombreArchivo);
    }

    /**
     * Genera el reporte en Excel (solo intervenciones por ahora)
     */
    public function generarExcel(Request $request)
    {
        $validated = $request->validate([
            'nucleo'          => 'nullable|in:intervenciones,inventario,licencias,tickets',
            'fecha_desde'     => 'nullable|date',
            'fecha_hasta'     => 'nullable|date|after_or_equal:fecha_desde',
            'tecnico_id'      => 'nullable|exists:users,id',
            'area_id'         => 'nullable|exists:areas,id',
            'estado_equipo'   => 'nullable|string',
            'prioridad_ticket'=> 'nullable|string',
            'estado_ticket'   => 'nullable|string',
            'tipo_licencia'   => 'nullable|string',
            'equipo_id'       => 'nullable|integer|exists:equipos,id',
            'agrupar_por'     => 'nullable|string|in:tecnico,equipo',
        ]);

        $user = auth()->user();
        $hash = ReporteGenerado::generarHash($user->id);
        $nucleo = $validated['nucleo'] ?? 'intervenciones';
        $nombreArchivo = 'Reporte_GTI_' . now()->format('Y-m-d_His') . '.xlsx';

        [$datos, $descripcion, , , $totalRegistros] =
            $this->buildReportData($nucleo, $validated, $user, $hash);

        ReporteGenerado::create([
            'user_id'          => $user->id,
            'hash_verificacion'=> $hash,
            'tipo'             => 'excel',
            'nombre_archivo'   => $nombreArchivo,
            'filtros'          => $validated,
            'descripcion'      => $descripcion . ' (Excel)',
            'fecha_inicio'     => $validated['fecha_desde'] ?? null,
            'fecha_fin'        => $validated['fecha_hasta'] ?? null,
            'total_registros'  => $totalRegistros,
        ]);

        $collection = $datos['registros'];
        return Excel::download(new IntervencionsExport($collection), $nombreArchivo);
    }

    /**
     * Construye los datos del reporte según el núcleo seleccionado
     */
    private function buildReportData(string $nucleo, array $filtros, $user, string $hash): array
    {
        $isAdmin   = $user->getRoleNames()->contains('SuperAdmin');
        $isTecnico = $user->getRoleNames()->contains('Tecnico');
        $isUsuario = !$isAdmin && !$isTecnico;
        $generadoPor  = $user->name;
        $fechaGen     = now()->format('d/m/Y H:i:s');
        $fechaInicioF = isset($filtros['fecha_desde']) ? Carbon::parse($filtros['fecha_desde'])->format('d/m/Y') : 'N/A';
        $fechaFinF    = isset($filtros['fecha_hasta']) ? Carbon::parse($filtros['fecha_hasta'])->format('d/m/Y') : 'N/A';

        switch ($nucleo) {
            case 'inventario':
                abort_if(!$isAdmin, 403, 'No tienes permiso para generar este reporte.');
                $query = Equipo::with('area')->withCount('intervenciones');
                if (!empty($filtros['area_id']))      $query->where('area_id', $filtros['area_id']);
                if (!empty($filtros['estado_equipo'])) $query->where('estado', $filtros['estado_equipo']);
                $registros   = $query->orderBy('tipo')->get();
                $descripcion = 'Inventario de Equipos de Hardware';
                $nombre      = 'Reporte_Inventario_' . now()->format('Y-m-d_His') . '.pdf';
                $vista       = 'reportes.inventario';
                break;

            case 'licencias':
                abort_if(!$isAdmin, 403, 'No tienes permiso para generar este reporte.');
                $query = Licencia::with('equipos.area');
                if (!empty($filtros['tipo_licencia'])) $query->where('tipo', $filtros['tipo_licencia']);
                $registros   = $query->orderBy('nombre')->get();
                $descripcion = 'Reporte de Licencias de Software';
                $nombre      = 'Reporte_Licencias_' . now()->format('Y-m-d_His') . '.pdf';
                $vista       = 'reportes.licencias';
                break;

            case 'tickets':
                $query = Ticket::with(['solicitante', 'tecnico', 'intervenciones.equipo', 'intervenciones.media'])->withTrashed()->whereNull('deleted_at');
                if (!empty($filtros['fecha_desde']) && !empty($filtros['fecha_hasta'])) {
                    $query->whereBetween('created_at', [
                        Carbon::parse($filtros['fecha_desde'])->startOfDay(),
                        Carbon::parse($filtros['fecha_hasta'])->endOfDay(),
                    ]);
                }
                if (!empty($filtros['prioridad_ticket'])) $query->where('prioridad', $filtros['prioridad_ticket']);
                if (!empty($filtros['estado_ticket']))    $query->where('estado', $filtros['estado_ticket']);
                // Restricción por rol: admin puede filtrar por cualquier técnico;
                // técnico solo ve sus propios tickets; usuario normal solo los que él creó
                if ($isTecnico) {
                    $query->where('tecnico_id', $user->id);
                } elseif ($isUsuario) {
                    $query->where('requested_by_id', $user->id);
                } else {
                    // Admin: respeta filtro opcional de técnico
                    if (!empty($filtros['tecnico_id'])) $query->where('tecnico_id', $filtros['tecnico_id']);
                }
                $registros   = $query->orderBy('created_at', 'desc')->get();

                // Métricas de SLA simplificadas
                $totalTickets   = $registros->count();
                $resueltos      = $registros->whereIn('estado', ['Resuelto', 'Cerrado'])->count();
                $tasaResolucion = $totalTickets > 0 ? round(($resueltos / $totalTickets) * 100) : 0;
                $porPrioridad   = $registros->groupBy('prioridad')->map->count();
                $porTecnico     = $registros->groupBy(fn($t) => $t->tecnico?->name ?? 'Sin asignar')->map->count();

                $descripcion = 'Reporte de Mesa de Ayuda / Tickets';
                $nombre      = 'Reporte_Tickets_' . now()->format('Y-m-d_His') . '.pdf';
                $vista       = 'reportes.tickets';
                $datos       = compact('registros', 'hash', 'generadoPor', 'fechaGen', 'fechaInicioF', 'fechaFinF', 'filtros',
                                       'totalTickets', 'resueltos', 'tasaResolucion', 'porPrioridad', 'porTecnico');
                return [$datos, $descripcion, $nombre, $vista, $registros->count()];

            default: // intervenciones
                $query = Intervencion::query()->with(['equipo.area', 'user', 'ticket']);
                if (!empty($filtros['fecha_desde']) && !empty($filtros['fecha_hasta'])) {
                    $query->whereBetween('created_at', [
                        Carbon::parse($filtros['fecha_desde'])->startOfDay(),
                        Carbon::parse($filtros['fecha_hasta'])->endOfDay(),
                    ]);
                }
                if (!$isAdmin) {
                    if ($user->getRoleNames()->contains('Tecnico')) {
                        $query->where('user_id', $user->id);
                    } else {
                        $query->whereHas('ticket', fn($q) => $q->where('requested_by_id', $user->id));
                    }
                } else {
                    if (!empty($filtros['tecnico_id'])) $query->where('user_id', $filtros['tecnico_id']);
                    if (!empty($filtros['area_id']))    $query->whereHas('equipo', fn($q) => $q->where('area_id', $filtros['area_id']));
                    if (!empty($filtros['equipo_id'])) $query->where('equipo_id', $filtros['equipo_id']);
                }
                $conEvidencias = !empty($filtros['con_evidencias']) && $filtros['con_evidencias'] !== 'false';
                if ($conEvidencias) {
                    $query->with('media');
                }
                $registros   = $query->orderBy('created_at', 'desc')->get();
                $descripcion = 'Bitácora de Intervenciones Técnicas';
                $nombre      = 'Reporte_Intervenciones_' . now()->format('Y-m-d_His') . '.pdf';
                $vista       = 'reportes.bitacora';
                break;
        }

        $datos = compact('registros', 'hash', 'generadoPor', 'fechaGen', 'fechaInicioF', 'fechaFinF');
        $datos['con_evidencias'] = $conEvidencias ?? false;
        $datos['agrupar_por']    = $filtros['agrupar_por'] ?? 'tecnico';
        return [$datos, $descripcion, $nombre, $vista, $registros->count()];
    }

    /**
     * Valida un reporte mediante su hash (ruta autenticada)
     */
    public function validar($hash = null)
    {
        if (!$hash) {
            return Inertia::render('Reportes/Validar', [
                'valido'  => false,
                'reporte' => null,
                'hash'    => null,
            ]);
        }

        $reporte = ReporteGenerado::where('hash_verificacion', $hash)->with('user')->first();
        $valido  = $reporte !== null;

        return Inertia::render('Reportes/Validar', [
            'valido'  => $valido,
            'reporte' => $reporte ? [
                'hash_verificacion' => $reporte->hash_verificacion,
                'tipo'              => $reporte->tipo,
                'nucleo'            => $reporte->filtros['nucleo'] ?? 'intervenciones',
                'usuario'           => $reporte->user,
                'created_at'        => $reporte->created_at,
                'fecha_inicio'      => $reporte->fecha_inicio,
                'fecha_fin'         => $reporte->fecha_fin,
                'total_registros'   => $reporte->total_registros,
                'descripcion'       => $reporte->descripcion,
                'filtros'           => $reporte->filtros,
            ] : null,
            'hash' => $hash,
        ]);
    }
}
