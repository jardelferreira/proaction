import Swal from 'sweetalert2'
import withReactContent from 'sweetalert2-react-content'

export const Alert = withReactContent(Swal)

export const baseAlertConfig = {
  confirmButtonText: 'OK',
}
