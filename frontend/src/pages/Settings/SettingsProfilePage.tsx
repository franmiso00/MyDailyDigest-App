import { Card, CardBody } from '../../components/common'
import { SettingsProfile } from './SettingsProfile'

export const SettingsProfilePage = () => {
  return (
    <>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Configuración</h1>
      <Card>
        <CardBody>
          <SettingsProfile />
        </CardBody>
      </Card>
    </>
  )
}

