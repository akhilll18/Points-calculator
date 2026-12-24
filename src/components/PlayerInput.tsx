import type { FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { Button } from './ui/button'
import { Input } from './ui/input'

type PlayerInputProps = {
  value: string
  onChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function PlayerInput({ value, onChange, onSubmit }: PlayerInputProps) {
  return <form className="player-form" onSubmit={onSubmit}>
    <Input value={value} onChange={(event) => onChange(event.target.value)} placeholder="Player name" aria-label="Player name" maxLength={32} />
    <Button type="submit" disabled={!value.trim()}><Plus size={16} /> Add player</Button>
  </form>
}