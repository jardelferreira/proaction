export type ModalProps = {
    open: boolean
    title?: string
    children: ReactNode
    onClose: () => void
}
