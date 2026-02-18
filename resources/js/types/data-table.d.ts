export type HeaderAction =
    | {
        type: 'link'
        label: string
        href: string
        icon?: React.ReactNode
        className?: string
    }
    | {
        type: 'button'
        label: string
        onClick: () => void
        icon?: React.ReactNode,
        className?: string
    }

export type DataTableProps<T> = {
    data: T[]
    columns: ColumnDef<T, any>[]
    searchPlaceholder?: string
    headerActions?: HeaderAction[]

}
