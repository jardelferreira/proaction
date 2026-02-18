import { Head, usePage, Link, router } from '@inertiajs/react'
import { ColumnDef } from '@tanstack/react-table'
import DashboardLayout from '@/layouts/DashboardLayout'
import { DataTable } from '@/components/DataTable'
import InviteTenantModal from '@/components/tenants/InviteTenantModal'

import { Mail, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import ConfirmModal from '@/components/ConfirmModal'
import { usePermission } from '@/hooks/usePermission'

type User = {
    id: number
    name: string
    email: string
    created_at: string
}


export default function TenantsIndex() {
    const { tenants } = usePage<{ tenants: User[] }>().props

    const [confirmOpen, setConfirmOpen] = useState(false)
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
    const [inviteOpen, setInviteOpen] = useState(false)
    const { can } = usePermission()

    function openDeleteModal(userId: number) {
        setSelectedUserId(userId)
        setConfirmOpen(true)
    }

    function closeDeleteModal() {
        setConfirmOpen(false)
        setSelectedUserId(null)
    }

    function confirmDelete() {
        if (!selectedUserId) return

        router.delete(route('admin.tenants.destroy', selectedUserId), {
            onFinish: closeDeleteModal,
        })
    }


    const columns: ColumnDef<User>[] = [
        {
            accessorKey: 'id',
            header: "#",
            meta: {
                className: 'w-20 text-cent font-medium'
            }
        },
        {
            accessorKey: 'name',
            header: 'Nome',
        },
        {
            accessorKey: 'email',
            header: 'E-mail',
        },
        {
            accessorKey: 'created_at',
            header: 'Criado em',
            cell: ({ getValue }) =>
                new Date(getValue<string>()).toLocaleDateString('pt-BR'),
        },
        {
            id: 'actions',
            header: 'Ações',
            meta: {
                className: 'w-24 text-right',
            },
            cell: ({ row }) => {
                const user = row.original

                if (!can('users-update') && !can('users-delete')) {
                    return null
                }

                return (
                    <div className="flex justify-end gap-2">
                        {can('users-update') && (
                            <Link
                                href={route('admin.users', user.id)}
                                className="p-2 rounded-md hover:bg-base-100"
                                title="Editar"
                            >
                                <Pencil className="h-4 w-4 text-core-600" />
                            </Link>
                        )}

                        {can('users-delete') && (
                            <button
                                onClick={() => openDeleteModal(user.id)}
                                className="p-2 rounded-md hover:bg-red-50 cursor-pointer"
                                title="Excluir"
                            >
                                <Trash2 className="h-4 w-4 text-red-600" />
                            </button>
                        )}
                    </div>
                )
            },
        }

    ]

    return (
        <>
            <Head title="Locatários" />

            <InviteTenantModal
                open={inviteOpen}
                onClose={() => setInviteOpen(false)}
            />
            <DataTable<User>
                data={tenants}
                columns={columns}
                searchPlaceholder="Buscar locatários..."
                headerActions={[
                    {
                        type: 'link',
                        href: route('admin.tenants.create'),
                        label: "Cadastro",
                        icon: <Plus className='h-4 w-4'/>
                    },
                    {
                        type: 'button',
                        onClick: () => setInviteOpen(true),
                        label: " Convidar",
                        icon: <Mail className='h-4 w-4 cursor-pointer' />,
                        className:'bg-yellow-300'
                    },
                ]}
            />
            <ConfirmModal
                open={confirmOpen}
                title="Excluir usuário"
                description="Esta ação não poderá ser desfeita. Deseja continuar?"
                confirmText="Excluir"
                onClose={closeDeleteModal}
                onConfirm={confirmDelete}
            />

        </>
    )
}

TenantsIndex.layout = (page: React.ReactNode) => (
    <DashboardLayout>{page}</DashboardLayout>
)
