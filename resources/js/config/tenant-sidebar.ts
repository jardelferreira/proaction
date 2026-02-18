import { Home, Users, ShieldCheck, UserLock, Building } from 'lucide-react'
import { LucideIcon } from 'lucide-react'

export type BaseNavItem = {
    label: string
    href: string
    icon: LucideIcon
    // controle de acesso (opcional)
    permission?: string
    canAny?: string[]
    canAll?: string[]
    active?: string | string[]

}

export type NavLink = BaseNavItem & {
    type: 'link'
    href: string
}

export type NavGroup = BaseNavItem & {
    type: 'group'
    children: NavLink[]
}

export type NavigationItem = NavLink | NavGroup

export const navigation: NavigationItem[] = [
    {
        type: 'link',
        label: 'Dashboard',
        href: route('dashboard'),
        icon: Home,
        active: 'dashboard'
    },
    {
        type: 'link',
        label: 'Usuários',
        href: route('admin.users'),
        icon: Users,
        permission: 'users-view',
        active: 'admin.users.*'
    },
    // {
    //     type: 'link',
    //     label: 'Locatários',
    //     href: route('admin.tenants.index'),
    //     icon: Building,
    //     permission: 'users-view',
    //     active: 'admin.tenants.*'
    // },
    {
        type: 'group',
        label: 'Permissões',
        href: route('admin.users'),
        icon: ShieldCheck,
        canAll: ['user-manager', 'permission-manager'],
        active: [
            'admin.permissions.*',
            'admin.roles.*',
        ],
        children: [
            {
                type: 'link',
                label: 'Usuários',
                icon: Users,
                href: route('admin.users'),
                permission: 'users-view',
                active: 'admin.tenants.users.*',
            },
            {
                type: 'link',
                label: 'Permissões',
                href: route('admin.permissions'),
                icon: UserLock,
                permission: 'permissions-view',
                active: 'admin.permissions.*'
            },
            {
                type: 'link',
                label: 'Funções',
                href: route('admin.permissions'),
                icon: UserLock,
                permission: 'permissions-view',
                active: 'admin.roles.*'
            },
        ],
    },
]
