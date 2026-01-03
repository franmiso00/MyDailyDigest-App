import { Checkbox } from '../common/Checkbox'

interface TopicCheckboxProps {
  topicId: string
  topicName: string
  selected: boolean
  onToggle: (topicId: string) => void
}

export const TopicCheckbox = ({ topicId, topicName, selected, onToggle }: TopicCheckboxProps) => {
  return (
    <Checkbox
      label={topicName}
      checked={selected}
      onChange={() => onToggle(topicId)}
      className="py-2"
    />
  )
}

