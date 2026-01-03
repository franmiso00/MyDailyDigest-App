import { Outlet } from 'react-router-dom'

export const ProtectedRoute = () => {
  // TEMPORAL: Autenticación deshabilitada para desarrollo
  // const { user, loading } = useAuth()

  // if (loading) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center">
  //       <Spinner size="lg" />
  //     </div>
  //   )
  // }

  // if (!user) {
  //   return <Navigate to="/login" replace />
  // }

  return <Outlet />
}

