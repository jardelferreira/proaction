import { PropsWithChildren, useState } from 'react'
import Header from '@/components/page/admin/Header'
import { LucideIcon, Home, Users } from 'lucide-react'
import { Sidebar } from '@/components/page/Sidebar'
import { usePage } from '@inertiajs/react'
import type {PageProps} from '@/types/inertia.d'
import {navigation} from '@/config/tenant-sidebar'

type NavItemProps = {
    collapsed: boolean
    label: string
    icon: LucideIcon,
    href: string,
}

export default function DashboardLayout({ children }: PropsWithChildren) {
    return (
        <div className="min-h-screen bg-base-50 flex">

            <Sidebar navigation={navigation} />
            {/* Main */}
            <div className="flex-1 flex flex-col">
                <Header />
                {children}
            </div>
        </div>
    )
}

