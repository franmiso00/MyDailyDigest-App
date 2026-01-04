import { Outlet, Navigate } from 'react-router-dom'
import { SignedIn, SignedOut } from '@clerk/clerk-react'
import { Spinner } from '../common'
import { ROUTES } from '../../constants/routes'

export const ProtectedRoute = () => {
  return (
    <>
      <SignedIn>
        <Outlet />
      </SignedIn>
      <SignedOut>
        <div className="min-h-screen flex items-center justify-center">
          <Spinner size="lg" />
        </div>
        <Navigate to={ROUTES.LOGIN} replace />
      </SignedOut>
    </>
  )
}

