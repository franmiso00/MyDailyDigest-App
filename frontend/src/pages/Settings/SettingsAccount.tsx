import { useState } from 'react'
import { Button, Modal } from '../../components/common'
import { Trash2, Download } from 'lucide-react'
import toast from 'react-hot-toast'

export const SettingsAccount = () => {
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const handleExportData = async () => {
    try {
      // TODO: Implement data export endpoint
      toast.success('Datos exportados correctamente')
    } catch (error) {
      toast.error('Error al exportar los datos')
    }
  }

  const handleDeleteAccount = async () => {
    try {
      // TODO: Implement account deletion endpoint
      toast.success('Cuenta eliminada')
      setShowDeleteModal(false)
    } catch (error) {
      toast.error('Error al eliminar la cuenta')
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Cuenta</h2>
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Exportar datos</h3>
          <p className="text-gray-500 mb-4">
            Descarga una copia de todos tus datos en formato JSON
          </p>
          <Button variant="outline" onClick={handleExportData}>
            <Download className="h-4 w-4 mr-2" />
            Exportar datos
          </Button>
        </div>

        <div className="pt-6 border-t border-gray-100">
          <h3 className="text-lg font-semibold text-error mb-4">Zona peligrosa</h3>
          <p className="text-gray-500 mb-4">
            Una vez que elimines tu cuenta, no podrás recuperarla. Todos tus datos serán
            eliminados permanentemente.
          </p>
          <Button variant="outline" onClick={() => setShowDeleteModal(true)}>
            <Trash2 className="h-4 w-4 mr-2" />
            Eliminar cuenta
          </Button>
        </div>
      </div>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Eliminar cuenta"
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            ¿Estás seguro de que quieres eliminar tu cuenta? Esta acción no se puede deshacer.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setShowDeleteModal(false)}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleDeleteAccount} className="bg-error hover:bg-error/90">
              Eliminar cuenta
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

