import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../common/Button'
import { useUser } from '@clerk/clerk-react'

export const Header = () => {
  const navigate = useNavigate()
  // Usar Clerk directamente ya que está disponible globalmente
  const { user } = useUser()

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-primary">MyDailyDigest</h1>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {!user && (
              <>
                <Link
                  to="/login"
                  className="text-gray-900 hover:text-primary transition-colors font-medium"
                >
                  Iniciar sesión
                </Link>
                <Button variant="primary" size="sm" onClick={() => navigate('/register')}>
                  Comenzar gratis
                </Button>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}

