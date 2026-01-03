import { Card, CardBody } from '../../components/common'
import { SettingsSources } from './SettingsSources'

export const SettingsSourcesPage = () => {
  return (
    <>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Configuración</h1>
      <Card>
        <CardBody>
          <SettingsSources />
        </CardBody>
      </Card>
    </>
  )
}

