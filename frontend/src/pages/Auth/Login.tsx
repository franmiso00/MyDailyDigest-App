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
  password: yup.string().required('La contraseña es requerida'),
  remember: yup.boolean(),
})

interface LoginFormData {
  email: string
  password: string
  remember: boolean
}

export const Login = () => {
  const navigate = useNavigate()
  const { login } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      remember: false,
    },
  })

  const onSubmit = async (data: LoginFormData) => {
    // TEMPORAL: Login mock para desarrollo
    try {
      await login({
        email: data.email,
        password: data.password,
      })
      // if (data.remember) {
      //   // Token is already stored in localStorage by AuthContext
      // }
      toast.success('Sesión iniciada correctamente (modo desarrollo)')
      navigate(ROUTES.DASHBOARD)
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Email o contraseña incorrectos')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <h1 className="text-2xl font-bold text-gray-900">Iniciar sesión</h1>
          <p className="text-gray-500 mt-2">Bienvenido de vuelta</p>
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
              placeholder="Tu contraseña"
              {...register('password')}
              error={errors.password?.message}
            />

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('remember')}
                  className="w-4 h-4 text-primary border-gray-100 rounded focus:ring-primary"
                />
                <span className="text-sm text-gray-600">Recordarme</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-sm text-primary hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              loading={isSubmitting}
            >
              Iniciar sesión
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              ¿No tienes cuenta?{' '}
              <Link to={ROUTES.REGISTER} className="text-primary font-semibold hover:underline">
                Regístrate gratis
              </Link>
            </p>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

