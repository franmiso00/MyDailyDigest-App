import { Link } from 'react-router-dom'

export const Footer = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-50 border-t border-gray-100 mt-auto">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-sm text-gray-500">
            © {currentYear} MyDailyDigest. Todos los derechos reservados.
          </div>
          <nav className="flex items-center gap-6">
            <Link
              to="/terms"
              className="text-sm text-gray-500 hover:text-primary transition-colors"
            >
              Términos
            </Link>
            <Link
              to="/privacy"
              className="text-sm text-gray-500 hover:text-primary transition-colors"
            >
              Privacidad
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-500 hover:text-primary transition-colors"
            >
              GitHub
            </a>
          </nav>
        </div>
      </div>
    </footer>
  )
}

