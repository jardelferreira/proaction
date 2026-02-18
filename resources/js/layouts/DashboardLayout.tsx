import { PropsWithChildren, useState } from 'react'
import Header from '@/components/page/admin/Header'
import { LucideIcon, Home, Users } from 'lucide-react'
import { Sidebar } from '@/components/page/Sidebar'
import { usePage } from '@inertiajs/react'
import type {PageProps} from '@/types/inertia.d'
import { navigation } from '@/config/sidebar'

// type NavItemProps = {
//     collapsed: boolean
//     label: string
//     icon: LucideIcon,
//     href: string,
// }

export default function DashboardLayout({ children }: PropsWithChildren) {
    return (
        <div className="min-h-screen bg-base-50 flex">

            <Sidebar navigation={navigation}/>
            {/* Main */}
            <div className="flex-1 flex flex-col">
                <Header />
                {children}
            </div>
        </div>
    )
}

// function NavItem({ collapsed, label, icon: Icon, href }: NavItemProps) {
//     return (
//         <Link
//             href={href}
//             className="flex items-center gap-3 px-3 py-2 rounded-md text-base-600 hover:bg-base-100"
//         >
//             <Icon className="h-5 w-5 text-base-500" />
//             {!collapsed && <span>{label}</span>}
//         </Link>
//     )
// }
