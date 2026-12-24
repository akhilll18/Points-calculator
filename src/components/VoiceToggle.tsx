import { Volume2, VolumeX } from 'lucide-react'

type VoiceToggleProps = { enabled: boolean; onChange: (enabled: boolean) => void }

export function VoiceToggle({ enabled, onChange }: VoiceToggleProps) {
  return (
    <button className="icon-button voice-toggle" type="button" aria-label={enabled ? 'Turn voice off' : 'Turn voice on'} title={enabled ? 'Voice on' : 'Voice off'} onClick={() => onChange(!enabled)}>
      {enabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
    </button>
  )
}