import { Card, CardBody } from '../../components/common'
import { SettingsTopics } from './SettingsTopics'

export const SettingsTopicsPage = () => {
  return (
    <>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Configuración</h1>
      <Card>
        <CardBody>
          <SettingsTopics />
        </CardBody>
      </Card>
    </>
  )
}

