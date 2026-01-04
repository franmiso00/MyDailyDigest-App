import { Card, CardHeader, CardBody } from '../../components/common'
import { Mail } from 'lucide-react'

/**
 * Página de verificación de email
 * Clerk maneja la verificación automáticamente, esta página es principalmente informativa
 */
export const VerifyEmail = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Mail className="h-8 w-8 text-primary" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 text-center">
            Verifica tu email
          </h1>
          <p className="text-gray-500 mt-2 text-center">
            Hemos enviado un enlace de verificación a tu email. Por favor, revisa tu bandeja de entrada y haz clic en el enlace para verificar tu cuenta.
          </p>
        </CardHeader>
        <CardBody>
          <div className="space-y-4">
            <p className="text-sm text-gray-600 text-center">
              Si no recibiste el email, verifica tu carpeta de spam o intenta iniciar sesión nuevamente.
            </p>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

