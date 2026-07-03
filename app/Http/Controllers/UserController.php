<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Area;
use Spatie\Permission\Models\Role;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index()
    {
        return Inertia::render('Users/Index', [
            'users' => User::with(['area', 'roles'])->get(),
            'areas' => Area::all(),
            'roles' => Role::all()
        ]);
    }

    /**
     * Anti-escalada de privilegios: solo un SuperAdmin puede otorgar el rol
     * SuperAdmin o modificar/eliminar la cuenta de un SuperAdmin existente.
     */
    private function assertPuedeGestionarRol(string $rol, ?User $objetivo = null): void
    {
        $actor = auth()->user();

        if ($rol === 'SuperAdmin' && ! $actor->isSuperAdmin()) {
            abort(403, 'Solo un SuperAdmin puede otorgar el rol SuperAdmin.');
        }

        if ($objetivo && $objetivo->isSuperAdmin() && ! $actor->isSuperAdmin()) {
            abort(403, 'Solo un SuperAdmin puede gestionar la cuenta de otro SuperAdmin.');
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'area_id' => 'nullable|exists:areas,id',
            'role' => 'required|exists:roles,name'
        ]);

        $this->assertPuedeGestionarRol($validated['role']);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'area_id' => $validated['area_id'],
        ]);

        $user->assignRole($validated['role']);

        return redirect()->route('users.index')->with('success', 'Usuario creado exitosamente.');
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => 'nullable|string|min:8',
            'area_id' => 'nullable|exists:areas,id',
            'role' => 'required|exists:roles,name'
        ]);

        $this->assertPuedeGestionarRol($validated['role'], $user);

        $user->name = $validated['name'];
        $user->email = $validated['email'];
        $user->area_id = $validated['area_id'];

        if (!empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();
        $user->syncRoles([$validated['role']]);

        return redirect()->route('users.index')->with('success', 'Usuario actualizado.');
    }

    public function destroy(User $user)
    {
        if (auth()->id() === $user->id) {
            return back()->withErrors(['message' => 'No puedes eliminar tu propia cuenta.']);
        }

        if ($user->isSuperAdmin() && ! auth()->user()->isSuperAdmin()) {
            abort(403, 'Solo un SuperAdmin puede eliminar la cuenta de otro SuperAdmin.');
        }

        $user->delete();
        return redirect()->route('users.index')->with('success', 'Usuario eliminado.');
    }
}
