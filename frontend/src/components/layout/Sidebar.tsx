import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Newspaper, Tag, Mail, User, LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { ROUTES } from '../../constants/routes'

interface SidebarItem {
  label: string
  icon: React.ReactNode
  path: string
}

export const Sidebar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const mainItems: SidebarItem[] = [
    {
      label: 'Dashboard',
      icon: <LayoutDashboard className="h-5 w-5" />,
      path: ROUTES.DASHBOARD,
    },
    {
      label: 'Fuentes',
      icon: <Newspaper className="h-5 w-5" />,
      path: ROUTES.SETTINGS.SOURCES,
    },
    {
      label: 'Tópicos',
      icon: <Tag className="h-5 w-5" />,
      path: ROUTES.SETTINGS.TOPICS,
    },
    {
      label: 'Entrega',
      icon: <Mail className="h-5 w-5" />,
      path: ROUTES.SETTINGS.DELIVERY,
    },
  ]

  const isActive = (path: string) => {
    // Si estamos en /settings sin subruta, considerar activo si coincide con profile
    if (location.pathname === ROUTES.SETTINGS.BASE && path === ROUTES.SETTINGS.PROFILE) {
      return true
    }
    // Para otras rutas, verificar si la ruta actual coincide exactamente
    return location.pathname === path
  }

  return (
    <aside className="w-64 bg-white border-r border-gray-100 min-h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-100">
        <Link to="/" className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-primary">MyDailyDigest</h1>
        </Link>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 py-4">
        <div className="px-3 space-y-1">
          {mainItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`
                flex items-center gap-3 px-3 py-2 rounded-lg
                transition-colors
                ${
                  isActive(item.path)
                    ? 'bg-primary text-white'
                    : 'text-gray-700 hover:bg-gray-50'
                }
              `}
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-gray-100 space-y-2">
        <Link
          to={ROUTES.SETTINGS.PROFILE}
          className={`
            flex items-center gap-3 px-3 py-2 rounded-lg
            transition-colors
            ${
              isActive(ROUTES.SETTINGS.PROFILE)
                ? 'bg-primary text-white'
                : 'text-gray-700 hover:bg-gray-50'
            }
          `}
        >
          <User className="h-5 w-5" />
          <span className="font-medium">Perfil</span>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-error hover:bg-gray-50 transition-colors"
        >
          <LogOut className="h-5 w-5" />
          <span className="font-medium">Cerrar sesión</span>
        </button>
        {user && (
          <div className="px-3 py-2">
            <p className="text-xs text-gray-500 truncate">{user.email}</p>
          </div>
        )}
      </div>
    </aside>
  )
}

