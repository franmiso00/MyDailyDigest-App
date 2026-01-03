import { Link } from 'react-router-dom'
import { Check, ArrowRight } from 'lucide-react'
import { Button } from '../components/common'
import { Header } from '../components/layout/Header'
import { Footer } from '../components/layout/Footer'
import { ROUTES } from '../constants/routes'

export const Landing = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-gray-50 to-white py-20 lg:py-32">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                Tu newsletter personalizada
                <span className="text-primary block mt-2">
                  en 3 simples pasos
                </span>
              </h1>
              <p className="text-xl text-gray-500 mb-8">
                Agrega noticias de tus fuentes favoritas, filtra por tópicos de interés
                y recibe un email personalizado con exactamente lo que te importa.
              </p>
              <Link to={ROUTES.REGISTER}>
                <Button variant="primary" size="lg" className="text-lg px-8">
                  Comenzar gratis
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 lg:py-32 bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              Cómo funciona
            </h2>
            <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">1</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Selecciona fuentes
                </h3>
                <p className="text-gray-500">
                  Elige de nuestro catálogo de medios reconocidos o añade tus propias URLs RSS.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">2</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Define intereses
                </h3>
                <p className="text-gray-500">
                  Navega nuestro árbol de tópicos y selecciona solo lo que te interesa.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">3</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Personaliza entrega
                </h3>
                <p className="text-gray-500">
                  Decide cuándo recibir tu email, cuántas noticias y qué plantilla usar.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-20 lg:py-32 bg-gray-50">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              Planes
            </h2>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {/* Free Plan */}
              <div className="bg-white rounded-xl border border-gray-100 p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Gratis</h3>
                <p className="text-4xl font-bold text-primary mb-6">
                  $0<span className="text-lg text-gray-500">/mes</span>
                </p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-success" />
                    <span className="text-gray-600">Hasta 3 fuentes</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-success" />
                    <span className="text-gray-600">Envío semanal</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-success" />
                    <span className="text-gray-600">Plantilla única</span>
                  </li>
                </ul>
                <Link to={ROUTES.REGISTER}>
                  <Button variant="outline" className="w-full">
                    Comenzar gratis
                  </Button>
                </Link>
              </div>

              {/* Pro Plan */}
              <div className="bg-primary rounded-xl text-white p-8 relative">
                <div className="absolute top-4 right-4 bg-white text-primary text-xs font-semibold px-3 py-1 rounded-full">
                  PRO
                </div>
                <h3 className="text-2xl font-bold mb-2">Pro</h3>
                <p className="text-4xl font-bold mb-6">
                  $9<span className="text-lg opacity-80">/mes</span>
                </p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5" />
                    <span>Fuentes ilimitadas</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5" />
                    <span>Envío diario</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5" />
                    <span>Resúmenes por IA</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5" />
                    <span>Múltiples plantillas</span>
                  </li>
                </ul>
                <Link to={ROUTES.REGISTER}>
                  <Button variant="secondary" className="w-full bg-white text-primary hover:bg-gray-50">
                    Comenzar Pro
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

