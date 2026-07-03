<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Equipo;
use App\Models\Licencia;
use App\Models\Intervencion;
use App\Models\Ticket;
use App\Models\Mantenimiento;
use App\Models\TareaProyecto;
use App\Models\Configuracion;
use Spatie\Activitylog\Models\Activity;

class DashboardController extends Controller
{
    private const MESES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

    public function index(Request $request)
    {
        $user = $request->user();
        $rol  = $user->getRoleNames()->first() ?? 'Usuario';

        [$stats, $chartMain, $chartSecondary, $recentLeft, $recentRight, $titleLeft, $titleRight] =
            match (true) {
                $rol === 'SuperAdmin' => $this->dashboardAdmin($user),
                $rol === 'Admin'      => $this->dashboardAdmin($user),
                $rol === 'Tecnico'   => $this->dashboardTecnico($user),
                default              => $this->dashboardUsuario($user),
            };

        return Inertia::render('Dashboard', [
            'userRole'       => $rol,
            'stats'          => $stats,
            'chartMain'      => $chartMain,
            'chartSecondary' => $chartSecondary,
            'recentLeft'     => $recentLeft,
            'recentRight'    => $recentRight,
            'titleLeft'      => $titleLeft,
            'titleRight'     => $titleRight,
        ]);
    }

    // ─────────────────────── SuperAdmin ───────────────────────

    private function dashboardAdmin($user): array
    {
        $stats = [
            'equiposTotales'  => Equipo::count(),
            'licenciasVencer' => Licencia::whereNotNull('fecha_vencimiento')
                ->where('fecha_vencimiento', '<=', now()->addDays(30))
                ->count(),
            'slaVencidos'     => $this->contarSlaVencidos(),
            'ticketsCriticos' => Ticket::whereIn('estado', Ticket::ESTADOS_ACTIVOS)
                ->whereIn('prioridad', ['Alta', 'Crítica'])
                ->count(),
        ];

        $chartMain      = $this->chartIntervencionesGlobal();
        $chartSecondary = Equipo::selectRaw("tipo, count(*) as total")
            ->groupBy('tipo')
            ->orderByRaw('count(*) desc')
            ->get()
            ->map(fn($e) => ['name' => $e->tipo ?: 'Sin Tipo', 'cantidad' => (int) $e->total])
            ->toArray();

        $recentLeft = Activity::with('causer')->latest()->take(6)->get()
            ->map(fn($act) => [
                'id'         => $act->id,
                'title'      => $act->causer?->name ?? 'Sistema',
                'subtitle'   => $act->description,
                'badge'      => null,
                'badgeColor' => 'gray',
                'time'       => $act->created_at->diffForHumans(),
            ])->toArray();

        $recentRight = Equipo::withCount('intervenciones')
            ->with('area')
            ->orderByDesc('intervenciones_count')
            ->take(6)
            ->get()
            ->map(fn($e) => [
                'id'        => $e->id,
                'col1_main' => "{$e->tipo} — {$e->marca}",
                'col1_sub'  => $e->modelo,
                'col2'      => $e->area?->nombre ?? 'Sin área',
                'meta'      => $e->intervenciones_count . ' intervenc.',
            ])->toArray();

        return [$stats, $chartMain, $chartSecondary, $recentLeft, $recentRight,
                'Top Actividades de Auditoría', 'Equipos más Problemáticos'];
    }

    // ─────────────────────── Técnico ───────────────────────

    private function dashboardTecnico($user): array
    {
        $stats = [
            'ticketsAsignados'    => Ticket::where('tecnico_id', $user->id)
                ->whereIn('estado', Ticket::ESTADOS_ACTIVOS)->count(),
            'mantenimientosSemana'=> Mantenimiento::where('tecnico_id', $user->id)
                ->whereBetween('fecha_programada', [now()->startOfWeek(), now()->endOfWeek()])
                ->where('estado', '!=', 'Completado')->count(),
            'tareasPendientes'    => TareaProyecto::whereHas('asignados', fn($q) => $q->where('users.id', $user->id))
                ->whereNotIn('estado_kanban', ['Listo', 'Completado'])->count(),
            'slaRiesgo'           => $this->contarSlaVencidos($user->id),
        ];

        $chartMain      = $this->chartTicketsTecnico($user->id);
        $chartSecondary = null;

        $recentLeft = Ticket::where('tecnico_id', $user->id)
            ->whereIn('estado', Ticket::ESTADOS_ACTIVOS)
            ->with('solicitante')
            ->orderByRaw("CASE prioridad WHEN 'Crítica' THEN 0 WHEN 'Alta' THEN 1 WHEN 'Media' THEN 2 ELSE 3 END")
            ->latest()
            ->take(6)
            ->get()
            ->map(fn($t) => [
                'id'         => $t->id,
                'title'      => $t->titulo,
                'subtitle'   => 'Solicitante: ' . ($t->solicitante?->name ?? 'N/A'),
                'badge'      => $t->prioridad,
                'badgeColor' => match ($t->prioridad) {
                    'Crítica' => 'red',
                    'Alta'    => 'rose',
                    'Media'   => 'amber',
                    default   => 'gray',
                },
                'time' => $t->created_at->diffForHumans(),
            ])->toArray();

        $recentRight = Mantenimiento::where('tecnico_id', $user->id)
            ->where('fecha_programada', '>=', now())
            ->where('estado', '!=', 'Completado')
            ->with('equipo')
            ->orderBy('fecha_programada')
            ->take(6)
            ->get()
            ->map(fn($m) => [
                'id'        => $m->id,
                'col1_main' => $m->titulo,
                'col1_sub'  => $m->equipo ? "{$m->equipo->tipo} — {$m->equipo->marca}" : 'Sin equipo',
                'col2'      => $m->prioridad,
                'meta'      => $m->fecha_programada->format('d/m/Y'),
            ])->toArray();

        return [$stats, $chartMain, $chartSecondary, $recentLeft, $recentRight,
                'Mis Tickets Activos (por Urgencia)', 'Mis Próximos Mantenimientos'];
    }

    // ─────────────────────── Usuario ───────────────────────

    private function dashboardUsuario($user): array
    {
        $misEquiposIds = Equipo::where('responsable_id', $user->id)->pluck('id');

        $stats = [
            'ticketsAbiertos'       => Ticket::where('requested_by_id', $user->id)
                ->whereIn('estado', Ticket::ESTADOS_ACTIVOS)->count(),
            'misEquipos'            => Equipo::where('responsable_id', $user->id)->count(),
            'proximosMantenimientos'=> Mantenimiento::whereIn('equipo_id', $misEquiposIds)
                ->where('fecha_programada', '>=', now())
                ->whereDate('fecha_programada', '<=', now()->addDays(15))
                ->where('estado', '!=', 'Completado')->count(),
            'ticketsResueltos'      => Ticket::where('requested_by_id', $user->id)
                ->whereIn('estado', ['Resuelto', 'Cerrado'])
                ->whereMonth('updated_at', now()->month)->count(),
        ];

        $chartMain      = null;
        $chartSecondary = null;

        $recentLeft = Ticket::where('requested_by_id', $user->id)
            ->with('tecnico')
            ->latest()
            ->take(6)
            ->get()
            ->map(fn($t) => [
                'id'         => $t->id,
                'title'      => $t->titulo,
                'subtitle'   => $t->tecnico ? "Técnico: {$t->tecnico->name}" : 'Sin técnico asignado',
                'badge'      => $t->estado,
                'badgeColor' => match ($t->estado) {
                    'Resuelto', 'Cerrado' => 'green',
                    'En Progreso'         => 'blue',
                    'Abierto'             => 'amber',
                    default               => 'gray',
                },
                'time' => $t->created_at->diffForHumans(),
            ])->toArray();

        $recentRight = Mantenimiento::whereIn('equipo_id', $misEquiposIds)
            ->where('fecha_programada', '>=', now())
            ->where('estado', '!=', 'Completado')
            ->with('equipo')
            ->orderBy('fecha_programada')
            ->take(6)
            ->get()
            ->map(fn($m) => [
                'id'        => $m->id,
                'col1_main' => $m->titulo,
                'col1_sub'  => $m->equipo ? "{$m->equipo->tipo} — {$m->equipo->marca}" : 'Sin equipo',
                'col2'      => $m->prioridad,
                'meta'      => $m->fecha_programada->format('d/m/Y'),
            ])->toArray();

        return [$stats, $chartMain, $chartSecondary, $recentLeft, $recentRight,
                'Historial de Mis Tickets', 'Mantenimientos Próximos a Mis Equipos'];
    }

    // ─────────────────────── Helpers ───────────────────────

    /**
     * Cuenta tickets activos cuyo tiempo desde creación supera el umbral de SLA según prioridad.
     * Los umbrales se leen de la tabla configuraciones; si no existen se usan los valores por defecto.
     */
    private function contarSlaVencidos(?int $tecnicoId = null): int
    {
        $query = Ticket::whereIn('estado', Ticket::ESTADOS_ACTIVOS);
        if ($tecnicoId) {
            $query->where('tecnico_id', $tecnicoId);
        }
        $horas = [
            'Alta'    => (int) (Configuracion::get('sla_horas_alta')  ?? 24),
            'Media'   => (int) (Configuracion::get('sla_horas_media') ?? 72),
            'Baja'    => (int) (Configuracion::get('sla_horas_baja')  ?? 168),
            'Crítica' => (int) (Configuracion::get('sla_horas_alta')  ?? 24),
            'Urgente' => 8,
        ];
        return $query->get(['created_at', 'prioridad'])->filter(function ($t) use ($horas) {
            return $t->created_at->diffInHours(now()) > ($horas[$t->prioridad] ?? 72);
        })->count();
    }

    private function chartIntervencionesGlobal(): array
    {
        $start = now()->subMonths(5)->startOfMonth();
        $rows  = Intervencion::where('created_at', '>=', $start)
            ->get(['created_at', 'tipo_intervencion']);

        $byMonth = [];
        foreach ($rows as $r) {
            $key = $r->created_at->month . '-' . $r->created_at->year;
            if (!isset($byMonth[$key])) {
                $byMonth[$key] = ['hw' => 0, 'sw' => 0];
            }
            if (!empty($r->tipo_intervencion['tipo_hardware'])) $byMonth[$key]['hw']++;
            if (!empty($r->tipo_intervencion['tipo_software'])) $byMonth[$key]['sw']++;
        }

        $chart = [];
        for ($i = 5; $i >= 0; $i--) {
            $base    = now()->subMonths($i);
            $key     = $base->month . '-' . $base->year;
            $chart[] = [
                'name'     => self::MESES[$base->month - 1],
                'Hardware' => $byMonth[$key]['hw'] ?? 0,
                'Software' => $byMonth[$key]['sw'] ?? 0,
            ];
        }
        return $chart;
    }

    private function chartTicketsTecnico(int $tecnicoId): array
    {
        $start = now()->subMonths(5)->startOfMonth();

        $resueltos = Ticket::where('tecnico_id', $tecnicoId)
            ->whereIn('estado', ['Resuelto', 'Cerrado'])
            ->where('updated_at', '>=', $start)
            ->get(['updated_at'])
            ->groupBy(fn($t) => $t->updated_at->month . '-' . $t->updated_at->year)
            ->map->count();

        $abiertos = Ticket::where('tecnico_id', $tecnicoId)
            ->where('estado', 'Abierto')
            ->where('created_at', '>=', $start)
            ->get(['created_at'])
            ->groupBy(fn($t) => $t->created_at->month . '-' . $t->created_at->year)
            ->map->count();

        $chart = [];
        for ($i = 5; $i >= 0; $i--) {
            $base    = now()->subMonths($i);
            $key     = $base->month . '-' . $base->year;
            $chart[] = [
                'name'      => self::MESES[$base->month - 1],
                'Resueltos' => $resueltos[$key] ?? 0,
                'Abiertos'  => $abiertos[$key]  ?? 0,
            ];
        }
        return $chart;
    }
}

