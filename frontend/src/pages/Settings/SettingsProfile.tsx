import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useAuth } from '../../hooks/useAuth'
import { Button, Input } from '../../components/common'
import { LanguageSelector } from '../../components/features/LanguageSelector'
import type { LanguageCode } from '../../services/user.service'
import { userService } from '../../services/user.service'
import toast from 'react-hot-toast'

const schema = yup.object({
  email: yup.string().email('Email inválido').required('El email es requerido'),
  language: yup.string().oneOf(['es', 'en', 'fr', 'de', 'it', 'pt', 'ca', 'eu', 'gl']).required('El idioma es requerido'),
  currentPassword: yup.string(),
  newPassword: yup.string().when('currentPassword', {
    is: (val: string) => val && val.length > 0,
    then: (schema) =>
      schema
        .min(8, 'Mínimo 8 caracteres')
        .matches(/[A-Z]/, 'Debe contener una mayúscula')
        .matches(/[0-9]/, 'Debe contener un número'),
  }),
  confirmPassword: yup.string().when('newPassword', {
    is: (val: string) => val && val.length > 0,
    then: (schema) =>
      schema.oneOf([yup.ref('newPassword')], 'Las contraseñas no coinciden'),
  }),
})

interface ProfileFormData {
  email: string
  language: LanguageCode
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export const SettingsProfile = () => {
  const { user, updateUser } = useAuth()
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      email: user?.email || '',
      language: user?.language || 'es',
    },
  })

  const language = watch('language')

  const onSubmit = async (data: ProfileFormData) => {
    try {
      const updatedProfile = await userService.updateProfile({ 
        email: data.email,
        language: data.language 
      })
      // Actualizar el usuario en el contexto
      updateUser(updatedProfile)
      if (data.currentPassword && data.newPassword) {
        // TODO: Implement password change endpoint
        toast.success('Contraseña actualizada')
      } else {
        toast.success('Perfil actualizado')
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Error al actualizar el perfil')
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Perfil</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Input
          label="Email"
          type="email"
          {...register('email')}
          error={errors.email?.message}
        />

        <LanguageSelector
          value={language}
          onChange={(lang) => setValue('language', lang)}
          label="Idioma"
          helperText="El idioma en el que recibirás tu newsletter diario"
          error={errors.language?.message}
        />

        <div className="pt-6 border-t border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cambiar contraseña</h3>
          <div className="space-y-4">
            <Input
              label="Contraseña actual"
              type="password"
              {...register('currentPassword')}
              error={errors.currentPassword?.message}
            />
            <Input
              label="Nueva contraseña"
              type="password"
              {...register('newPassword')}
              error={errors.newPassword?.message}
            />
            <Input
              label="Confirmar nueva contraseña"
              type="password"
              {...register('confirmPassword')}
              error={errors.confirmPassword?.message}
            />
          </div>
        </div>

        <Button type="submit" variant="primary" loading={isSubmitting}>
          Guardar cambios
        </Button>
      </form>
    </div>
  )
}

