<?php

namespace Tests\Feature;

use App\Models\Licencia;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;

class LicenciaNumeroLicenciaTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        app(PermissionRegistrar::class)->forgetCachedPermissions();
        Role::create(['name' => 'Admin']);

        $this->admin = User::factory()->create();
        $this->admin->assignRole('Admin');
    }

    private function datosValidos(array $extra = []): array
    {
        return array_merge([
            'nombre' => 'Microsoft Office 2024',
            'tipo' => 'Volumen',
            'cupos_totales' => 10,
            'numero_licencia' => 'NKJFK-GPHP7-G8C3J-P6JXR-HQRJR',
            'fecha_vencimiento' => '',
            'duracion_meses' => '',
        ], $extra);
    }

    private function crearLicencia(): Licencia
    {
        return Licencia::create([
            'nombre' => 'Microsoft Office 2024',
            'tipo' => 'Volumen',
            'cupos_totales' => 10,
            'numero_licencia' => 'NKJFK-GPHP7-G8C3J-P6JXR-HQRJR',
        ]);
    }

    public function test_no_permite_crear_licencia_sin_numero(): void
    {
        $response = $this->actingAs($this->admin)
            ->post(route('licencias.store'), $this->datosValidos(['numero_licencia' => '']));

        $response->assertSessionHasErrors('numero_licencia');
        $this->assertDatabaseCount('licencias', 0);
    }

    public function test_crea_licencia_con_numero(): void
    {
        $response = $this->actingAs($this->admin)
            ->post(route('licencias.store'), $this->datosValidos());

        $response->assertRedirect(route('licencias.index'));
        $this->assertDatabaseHas('licencias', [
            'nombre' => 'Microsoft Office 2024',
            'numero_licencia' => 'NKJFK-GPHP7-G8C3J-P6JXR-HQRJR',
        ]);
    }

    public function test_no_permite_numero_de_licencia_duplicado(): void
    {
        $this->crearLicencia();

        $response = $this->actingAs($this->admin)
            ->post(route('licencias.store'), $this->datosValidos(['nombre' => 'Otra copia']));

        $response->assertSessionHasErrors('numero_licencia');
        $this->assertDatabaseCount('licencias', 1);
    }

    public function test_actualizar_conserva_su_propio_numero_sin_error_de_unicidad(): void
    {
        $licencia = $this->crearLicencia();

        $response = $this->actingAs($this->admin)
            ->put(route('licencias.update', $licencia), $this->datosValidos(['nombre' => 'Office renombrado']));

        $response->assertSessionHasNoErrors();
        $response->assertRedirect(route('licencias.index'));
        $this->assertDatabaseHas('licencias', [
            'id' => $licencia->id,
            'nombre' => 'Office renombrado',
        ]);
    }

    public function test_no_permite_actualizar_licencia_sin_numero(): void
    {
        $licencia = $this->crearLicencia();

        $response = $this->actingAs($this->admin)
            ->put(route('licencias.update', $licencia), $this->datosValidos(['numero_licencia' => '']));

        $response->assertSessionHasErrors('numero_licencia');
    }
}
