import { SignUp } from '@clerk/clerk-react'
import { ROUTES } from '../../constants/routes'

export const Register = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md flex justify-center">
        <SignUp
          routing="path"
          path="/register"
          signInUrl={ROUTES.LOGIN}
          afterSignUpUrl={ROUTES.ONBOARDING.SOURCES}
        />
      </div>
    </div>
  )
}

