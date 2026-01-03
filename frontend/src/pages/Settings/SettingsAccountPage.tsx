import { Card, CardBody } from '../../components/common'
import { SettingsAccount } from './SettingsAccount'

export const SettingsAccountPage = () => {
  return (
    <>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Configuración</h1>
      <Card>
        <CardBody>
          <SettingsAccount />
        </CardBody>
      </Card>
    </>
  )
}

