<?php

namespace App\Http\Controllers;

use App\Models\Configuracion;
use Illuminate\Support\Facades\Storage;

/**
 * Sirve el escudo de la entidad sin autenticación: se necesita en el login y
 * como favicon. Solo se aceptan bitmaps al subirlo (ver ConfiguracionController),
 * así que mostrarlo inline no expone XSS.
 */
class BrandingController extends Controller
{
    public function escudo()
    {
        $path = Configuracion::branding()['escudo_path'];

        abort_if(! $path, 404);

        return response()->file(
            Storage::disk(Configuracion::ESCUDO_DISCO)->path($path),
            ['Cache-Control' => 'public, max-age=86400'],
        );
    }
}
