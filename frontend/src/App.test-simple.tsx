// Archivo de prueba temporal - NO USAR EN PRODUCCIÓN
// Este archivo es solo para diagnosticar problemas

import { BrowserRouter, Routes, Route } from 'react-router-dom'

function SimpleTestApp() {
  return (
    <BrowserRouter>
      <div style={{ padding: '20px', fontFamily: 'system-ui' }}>
        <h1 style={{ color: '#2C5AA0' }}>✅ Aplicación funcionando</h1>
        <p>Si ves este mensaje, la aplicación se está renderizando correctamente.</p>
        <Routes>
          <Route path="/" element={<div><h2>Página de inicio</h2></div>} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default SimpleTestApp

