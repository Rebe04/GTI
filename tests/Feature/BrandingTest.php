<?php

namespace Tests\Feature;

use App\Models\Configuracion;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;

class BrandingTest extends TestCase
{
    use RefreshDatabase;

    private User $superAdmin;
    private User $usuario;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('local');
        app(PermissionRegistrar::class)->forgetCachedPermissions();
        Role::create(['name' => 'SuperAdmin']);
        Role::create(['name' => 'Usuario']);

        $this->superAdmin = User::factory()->create();
        $this->superAdmin->assignRole('SuperAdmin');

        $this->usuario = User::factory()->create();
        $this->usuario->assignRole('Usuario');
    }

    private function subirEscudo(string $nombre = 'escudo.png'): void
    {
        $this->actingAs($this->superAdmin)
            ->post(route('configuracion.escudo.store'), [
                'escudo' => UploadedFile::fake()->image($nombre, 400, 400),
            ])
            ->assertSessionHasNoErrors();
    }

    // ── Ruta pública del escudo ─────────────────────────────────────────

    public function test_escudo_publico_responde_404_si_no_hay_escudo(): void
    {
        $this->get(route('branding.escudo'))->assertNotFound();
    }

    public function test_escudo_subido_se_sirve_sin_sesion(): void
    {
        $this->subirEscudo();

        $this->get(route('branding.escudo'))
            ->assertOk()
            ->assertHeader('Content-Type', 'image/png');
    }

    // ── Carga y eliminación (SuperAdmin) ────────────────────────────────

    public function test_superadmin_sube_escudo_y_se_guarda_en_storage_privado(): void
    {
        $this->subirEscudo();

        $path = Configuracion::get('escudo_path');
        $this->assertSame('branding/escudo.png', $path);
        Storage::disk('local')->assertExists($path);
    }

    /**
     * En IIS el temporal de PHP cae en C:\Windows\Temp, donde el app pool puede
     * crear archivos pero no listar la carpeta; ahí realpath() devuelve false.
     */
    public function test_guarda_escudo_aunque_realpath_del_temporal_falle(): void
    {
        $fake   = UploadedFile::fake()->image('escudo.png', 400, 400);
        $escudo = new class($fake->getPathname(), 'escudo.png', 'image/png', null, true) extends UploadedFile {
            public function getRealPath(): string|false
            {
                return false;
            }
        };

        $this->actingAs($this->superAdmin)
            ->post(route('configuracion.escudo.store'), ['escudo' => $escudo])
            ->assertRedirect()
            ->assertSessionHas('success');

        Storage::disk('local')->assertExists('branding/escudo.png');
    }

    public function test_rechaza_escudo_que_no_es_imagen_bitmap(): void
    {
        $this->actingAs($this->superAdmin)
            ->post(route('configuracion.escudo.store'), [
                'escudo' => UploadedFile::fake()->create('escudo.svg', 10, 'image/svg+xml'),
            ])
            ->assertSessionHasErrors('escudo');

        $this->assertNull(Configuracion::get('escudo_path'));
    }

    public function test_reemplazar_escudo_borra_el_archivo_anterior(): void
    {
        $this->subirEscudo('escudo.png');
        $this->subirEscudo('escudo.jpg');

        Storage::disk('local')->assertMissing('branding/escudo.png');
        Storage::disk('local')->assertExists('branding/escudo.jpg');
        $this->assertSame('branding/escudo.jpg', Configuracion::get('escudo_path'));
    }

    public function test_superadmin_elimina_escudo(): void
    {
        $this->subirEscudo();

        $this->actingAs($this->superAdmin)
            ->delete(route('configuracion.escudo.destroy'))
            ->assertSessionHasNoErrors();

        Storage::disk('local')->assertMissing('branding/escudo.png');
        $this->assertNull(Configuracion::get('escudo_path'));
        $this->get(route('branding.escudo'))->assertNotFound();
    }

    public function test_usuario_sin_rol_superadmin_no_puede_subir_escudo(): void
    {
        $this->actingAs($this->usuario)
            ->post(route('configuracion.escudo.store'), [
                'escudo' => UploadedFile::fake()->image('escudo.png'),
            ])
            ->assertForbidden();
    }

    // ── Nombre de entidad y área TI ─────────────────────────────────────

    public function test_superadmin_guarda_nombre_de_entidad_y_area_ti(): void
    {
        $this->actingAs($this->superAdmin)
            ->post(route('configuracion.update-global'), [
                'nombre_institucion' => 'Municipio de Prueba',
                'nombre_area_ti'     => 'Oficina de Sistemas',
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame('Municipio de Prueba', Configuracion::branding()['nombre']);
        $this->assertSame('Oficina de Sistemas', Configuracion::branding()['area_ti']);
    }

    public function test_branding_usa_app_name_si_no_hay_nombre_configurado(): void
    {
        config(['app.name' => 'GTI']);

        $this->assertSame('GTI', Configuracion::branding()['nombre']);
    }

    // ── Prop compartido en Inertia ──────────────────────────────────────

    public function test_branding_se_comparte_en_todas_las_paginas_inertia(): void
    {
        Configuracion::create(['clave' => 'nombre_institucion', 'valor' => 'Municipio de Prueba', 'tipo' => 'string']);
        Configuracion::create(['clave' => 'nombre_area_ti', 'valor' => 'Oficina de Sistemas', 'tipo' => 'string']);
        $this->subirEscudo();

        $this->actingAs($this->usuario)
            ->get(route('profile.edit'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('branding.nombre', 'Municipio de Prueba')
                ->where('branding.area_ti', 'Oficina de Sistemas')
                ->where('branding.escudo_url', fn ($url) => str_contains($url, '/branding/escudo'))
                ->missing('branding.escudo_path'));
    }

    public function test_branding_se_comparte_en_login_sin_sesion(): void
    {
        Configuracion::create(['clave' => 'nombre_institucion', 'valor' => 'Municipio de Prueba', 'tipo' => 'string']);

        $this->get(route('login'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('branding.nombre', 'Municipio de Prueba')
                ->where('branding.escudo_url', null));
    }

    // ── Plantillas PDF ──────────────────────────────────────────────────

    public static function vistasPdf(): array
    {
        return [
            'tickets'    => ['reportes.tickets'],
            'inventario' => ['reportes.inventario'],
            'licencias'  => ['reportes.licencias'],
            'bitacora'   => ['reportes.bitacora'],
        ];
    }

    #[DataProvider('vistasPdf')]
    public function test_plantilla_pdf_usa_el_branding_configurado(string $vista): void
    {
        $html = view($vista, $this->datosPdf([
            'institucion'  => 'Municipio de Prueba',
            'areaTi'       => 'Oficina de Sistemas',
            'escudoBase64' => 'data:image/png;base64,QUJD',
        ]))->render();

        $this->assertStringContainsString('Municipio de Prueba', $html);
        $this->assertStringContainsString('Oficina de Sistemas', $html);
        $this->assertStringContainsString('data:image/png;base64,QUJD', $html);
    }

    #[DataProvider('vistasPdf')]
    public function test_plantilla_pdf_omite_imagen_si_no_hay_escudo(string $vista): void
    {
        $html = view($vista, $this->datosPdf([
            'institucion'  => 'Municipio de Prueba',
            'areaTi'       => 'Oficina de Sistemas',
            'escudoBase64' => null,
        ]))->render();

        $this->assertStringNotContainsString('<img', $html);
    }

    private function datosPdf(array $branding): array
    {
        return array_merge([
            'registros'      => collect(),
            'hash'           => 'abc123',
            'generadoPor'    => 'Tester',
            'fechaGen'       => '01/01/2026 00:00:00',
            'fechaInicioF'   => 'N/A',
            'fechaFinF'      => 'N/A',
            'filtros'        => [],
            'totalTickets'   => 0,
            'resueltos'      => 0,
            'tasaResolucion' => 0,
            'porPrioridad'   => collect(),
            'porTecnico'     => collect(),
            'con_evidencias' => false,
            'agrupar_por'    => 'tecnico',
        ], $branding);
    }
}
