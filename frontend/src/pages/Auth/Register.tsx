import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Button, Input, Card, CardHeader, CardBody } from '../../components/common'
import { ROUTES } from '../../constants/routes'
import toast from 'react-hot-toast'

const schema = yup.object({
  email: yup.string().email('Email inválido').required('El email es requerido'),
  password: yup
    .string()
    .min(8, 'Mínimo 8 caracteres')
    .matches(/[A-Z]/, 'Debe contener una mayúscula')
    .matches(/[0-9]/, 'Debe contener un número')
    .required('La contraseña es requerida'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Las contraseñas no coinciden')
    .required('Confirma tu contraseña'),
  terms: yup
    .boolean()
    .oneOf([true], 'Debes aceptar los términos y condiciones')
    .required(),
})

interface RegisterFormData {
  email: string
  password: string
  confirmPassword: string
  terms: boolean
}

export const Register = () => {
  const navigate = useNavigate()
  const { register: registerUser } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: yupResolver(schema),
  })

  const onSubmit = async (data: RegisterFormData) => {
    // TEMPORAL: Register mock para desarrollo - redirige directamente al onboarding
    try {
      await registerUser({
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
      })
      toast.success('Cuenta creada exitosamente (modo desarrollo)')
      // En desarrollo, saltamos la verificación y vamos directo al onboarding
      navigate(ROUTES.ONBOARDING.SOURCES)
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Error al crear la cuenta')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <h1 className="text-2xl font-bold text-gray-900">Crear cuenta</h1>
          <p className="text-gray-500 mt-2">Comienza tu experiencia personalizada</p>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="tu@email.com"
              {...register('email')}
              error={errors.email?.message}
            />

            <Input
              label="Contraseña"
              type="password"
              placeholder="Mínimo 8 caracteres"
              {...register('password')}
              error={errors.password?.message}
              helperText="Debe contener mayúscula y número"
            />

            <Input
              label="Confirmar contraseña"
              type="password"
              placeholder="Repite tu contraseña"
              {...register('confirmPassword')}
              error={errors.confirmPassword?.message}
            />

            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                id="terms"
                {...register('terms')}
                className="mt-1 w-4 h-4 text-primary border-gray-100 rounded focus:ring-primary"
              />
              <label htmlFor="terms" className="text-sm text-gray-600">
                Acepto los{' '}
                <Link to="/terms" className="text-primary hover:underline">
                  términos y condiciones
                </Link>
              </label>
            </div>
            {errors.terms && (
              <p className="text-sm text-error">{errors.terms.message}</p>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              loading={isSubmitting}
            >
              Crear cuenta
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              ¿Ya tienes cuenta?{' '}
              <Link to={ROUTES.LOGIN} className="text-primary font-semibold hover:underline">
                Inicia sesión
              </Link>
            </p>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

