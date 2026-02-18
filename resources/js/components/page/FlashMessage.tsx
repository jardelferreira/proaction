import { useEffect } from 'react'
import { usePage } from '@inertiajs/react'
import Swal, { SweetAlertIcon } from 'sweetalert2'
import withReactContent from 'sweetalert2-react-content'

type FlashPayload = {
    success?: boolean
    status: string
    icon?: SweetAlertIcon
    message: string
}

const MySwal = withReactContent(Swal)

export default function FlashMessage() {
    const { flash } = usePage<{ flash?: FlashPayload }>().props
    console.log(flash)
    useEffect(() => {
        if (!flash?.status || !flash?.message) return

        MySwal.fire({
            icon: flash.icon ?? 'info',
            title: flash.status ?? 'Mensagem',
            text: flash.message,
            timer: 3000,
            showConfirmButton: false,
        })
    }, [flash?.status, flash?.message])

    return null
}
