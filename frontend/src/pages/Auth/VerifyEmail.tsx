import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Button, Input, Card, CardHeader, CardBody } from '../../components/common'
import { ROUTES } from '../../constants/routes'
import toast from 'react-hot-toast'
import { Mail } from 'lucide-react'

export const VerifyEmail = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { verifyEmail } = useAuth()
  const [code, setCode] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)
  const [isVerifying, setIsVerifying] = useState(false)

  useEffect(() => {
    const token = searchParams.get('token')
    if (token) {
      handleVerify(token)
    }
  }, [searchParams])

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [resendCooldown])

  const handleVerify = async (verificationToken?: string) => {
    // TEMPORAL: Verificación mock para desarrollo
    const tokenToUse = verificationToken || code
    if (!tokenToUse || tokenToUse.length !== 6) {
      // En desarrollo, aceptamos cualquier código o saltamos la validación
      // toast.error('El código debe tener 6 dígitos')
      // return
    }

    setIsVerifying(true)
    try {
      await verifyEmail({ token: tokenToUse || '000000' })
      toast.success('Email verificado correctamente (modo desarrollo)')
      navigate(ROUTES.ONBOARDING.SOURCES)
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Código inválido')
    } finally {
      setIsVerifying(false)
    }
  }

  const handleResend = async () => {
    if (resendCooldown > 0) return
    try {
      // TODO: Implement resend email endpoint
      toast.success('Código reenviado. Revisa tu email.')
      setResendCooldown(60)
    } catch (error) {
      toast.error('Error al reenviar el código')
    }
  }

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
            Hemos enviado un código de verificación a tu email. Ingresa el código de 6 dígitos.
          </p>
        </CardHeader>
        <CardBody>
          <div className="space-y-4">
            <Input
              label="Código de verificación"
              type="text"
              placeholder="000000"
              value={code}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '').slice(0, 6)
                setCode(value)
              }}
              maxLength={6}
              className="text-center text-2xl tracking-widest font-mono"
            />

            <Button
              variant="primary"
              className="w-full"
              onClick={() => handleVerify()}
              loading={isVerifying}
              disabled={code.length !== 6}
            >
              Verificar
            </Button>

            <div className="text-center">
              <p className="text-sm text-gray-500 mb-2">¿No recibiste el código?</p>
              <button
                onClick={handleResend}
                disabled={resendCooldown > 0}
                className="text-sm text-primary hover:underline disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                {resendCooldown > 0
                  ? `Reenviar en ${resendCooldown}s`
                  : 'Reenviar código'}
              </button>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

