<?php

namespace App\Http\Controllers;

use App\Models\Equipo;
use App\Models\Intervencion;
use Illuminate\Http\Request;

class IntervencionController extends Controller
{
    public function store(Request $request, Equipo $equipo)
    {
        $validated = $request->validate([
            'descripcion' => 'required|string',
            'tipo_hardware' => 'boolean',
            'tipo_software' => 'boolean',
            'tipo_licencia' => 'boolean',
            'oportunidad_mejora' => 'boolean',
            'detalles_mejora' => 'nullable|required_if:oportunidad_mejora,true|string',
            'licencia_id' => 'nullable|exists:licencias,id'
        ]);

        $intervencion = $equipo->intervenciones()->create([
            'user_id' => auth()->id(),
            'descripcion' => $validated['descripcion'],
            'tipo_intervencion' => [
                'tipo_hardware' => $validated['tipo_hardware'] ?? false,
                'tipo_software' => $validated['tipo_software'] ?? false,
                'tipo_licencia' => $validated['tipo_licencia'] ?? false,
                'oportunidad_mejora' => $validated['oportunidad_mejora'] ?? false,
                'detalles_mejora' => $validated['detalles_mejora'] ?? null,
                'licencia_id' => $validated['licencia_id'] ?? null,
            ]
        ]);

        if (!empty($validated['tipo_licencia']) && !empty($validated['licencia_id'])) {
            $licencia = \App\Models\Licencia::find($validated['licencia_id']);
            
            if ($licencia) {
                switch ($licencia->tipo) {
                    case 'Volumen':
                        if (is_null($licencia->fecha_activacion)) {
                            $licencia->fecha_activacion = now();
                            if ($licencia->duracion_meses) {
                                $licencia->fecha_vencimiento = now()->addMonths($licencia->duracion_meses);
                            }
                            $licencia->save();
                        }
                        $equipo->licencias()->attach($licencia->id, [
                            'fecha_instalacion' => now()
                        ]);
                        break;
                        
                    case 'Individual':
                    case 'Suscripción':
                    case 'OEM':
                        $pivotData = [
                            'fecha_instalacion' => now(),
                            'fecha_activacion' => now(),
                        ];
                        if ($licencia->duracion_meses) {
                            $pivotData['fecha_vencimiento'] = now()->addMonths($licencia->duracion_meses);
                        }
                        $equipo->licencias()->attach($licencia->id, $pivotData);
                        break;
                        
                    case 'Perpetua':
                    default:
                        $equipo->licencias()->attach($licencia->id, [
                            'fecha_instalacion' => now()
                        ]);
                        break;
                }
            }
        }

        return redirect()->back()->with('success', 'Intervención registrada correctamente.');
    }

    public function update(Request $request, Intervencion $intervencion)
    {
        // Solo el técnico autor o un admin pueden editar la bitácora (anti-IDOR)
        $user = auth()->user();
        abort_if(
            ! $user->isAdmin() && $intervencion->user_id !== $user->id,
            403,
            'Solo puedes editar tus propias intervenciones.'
        );

        $validated = $request->validate([
            'descripcion' => 'required|string',
            'tipo_hardware' => 'boolean',
            'tipo_software' => 'boolean',
            'tipo_licencia' => 'boolean',
            'oportunidad_mejora' => 'boolean',
            'detalles_mejora' => 'nullable|required_if:oportunidad_mejora,true|string',
        ]);

        // Merge sobre el JSON existente: preserva claves como licencia_id,
        // origen o mantenimiento_id que este formulario no gestiona.
        $intervencion->update([
            'descripcion' => $validated['descripcion'],
            'tipo_intervencion' => array_merge($intervencion->tipo_intervencion ?? [], [
                'tipo_hardware' => $validated['tipo_hardware'] ?? false,
                'tipo_software' => $validated['tipo_software'] ?? false,
                'tipo_licencia' => $validated['tipo_licencia'] ?? false,
                'oportunidad_mejora' => $validated['oportunidad_mejora'] ?? false,
                'detalles_mejora' => $validated['detalles_mejora'] ?? null,
            ])
        ]);

        return redirect()->back()->with('success', 'Intervención actualizada correctamente.');
    }
}
