<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Database\Seeder;
use App\Models\Role;
use App\Models\Permission;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class RolePermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
          // Permissões
        //   ['name' => '', 'description' => '']
        $permissions = [
            ['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'users-view','description' => 'Visualisar Usuários'],
            ['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'users-create','description' => 'Criar Usuários'],
            ['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'users-update','description' => 'Atualizar Usuários'],
            ['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'users-delete','description' => 'Excluir Usuários'],
            ['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'users-manager','description' => 'Gerenciar usuários'],
            ['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'permissions-manager', 'description' => 'Gerenciar permissões'],
            ['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'permissions-view', 'description' => 'Visualizar permissões'],
            ['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'roles-manager', 'description' => 'Gerenciar funções'],
            ['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'roles-view', 'description' => 'Visualizar funções'],
            ['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'dashboard', 'description' => 'Acesso a área restrita, dashboard de gerenciamento']
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate($permission);
        }

       $super = Role::firstOrCreate(['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'super-admin', 'description' => 'Adm Master do sistema']);
       $admin = Role::firstOrCreate(['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'admin', 'description' => 'Adm do sistema']);
       $guest = Role::firstOrCreate(['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'guest-admin', 'description' => 'Adm convidado, apenas permissões de visualização']);
       $usersManager = Role::firstOrCreate(['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'users-manager', 'description' => 'Autorizado a gerenciar usuários']);
       $PermissionsManager = Role::firstOrCreate(['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'permissions-manager', 'description' => 'Autorização para gerenciar permissões']);
       $RolesManager = Role::firstOrCreate(['guard_name' => 'web', 'uuid' => Str::uuid(), 'name' => 'roles-manager', 'description' => 'Autorização para gerenciar funções']);

        $super->syncPermissions(Permission::all()->pluck('name'));
        $admin->syncPermissions(Permission::all()->pluck('name'));
        $guest->syncPermissions(['users-view','permissions-view','roles-view','dashboard']);
        $usersManager->syncPermissions(['users-manager','users-view','users-create','users-update','users-delete']);
        $PermissionsManager->syncPermissions(['permissions-manager']);
        $RolesManager->syncPermissions(['roles-manager']);

        $superUser = User::where('email','proaction.adm@mail.com')->first();
        $superUser->assignRole('super-admin');
    }
}
