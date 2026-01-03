import { Card, CardBody } from '../../components/common'
import { SettingsDelivery } from './SettingsDelivery'

export const SettingsDeliveryPage = () => {
  return (
    <>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Configuración</h1>
      <Card>
        <CardBody>
          <SettingsDelivery />
        </CardBody>
      </Card>
    </>
  )
}

