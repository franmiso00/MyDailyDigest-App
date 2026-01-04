import { SignIn } from '@clerk/clerk-react'
import { ROUTES } from '../../constants/routes'

export const Login = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md flex justify-center">
        <SignIn
          routing="path"
          path="/login"
          signUpUrl={ROUTES.REGISTER}
          afterSignInUrl={ROUTES.DASHBOARD}
        />
      </div>
    </div>
  )
}

