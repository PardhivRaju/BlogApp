import { useEffect, useState } from 'react'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'

export function ProfilePage() {
  const { user, refreshProfile, saveProfile } = useAuth()
  const [name, setName] = useState(user?.name ?? '')
  const [birthDate, setBirthDate] = useState(user?.birth_date ?? '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void refreshProfile()
  }, [refreshProfile])

  useEffect(() => {
    setName(user?.name ?? '')
    setBirthDate(user?.birth_date ?? '')
  }, [user?.name, user?.birth_date])

  const onSave = async () => {
    setSaving(true)
    setMessage(null)
    setError(null)
    if (name.trim().length < 2) {
      setSaving(false)
      setError('Profile name must be at least 2 characters')
      return
    }
    try {
      await saveProfile({ name: name.trim(), birthDate: birthDate || null })
      setMessage('Profile updated')
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not update profile')
    } finally {
      setSaving(false)
    }
  }

  if (!user) return null

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Profile</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Email is fixed. You can update your profile name and date of birth.
        </p>
      </div>
      <Card className="p-6 sm:p-8">
        <div className="space-y-4">
          <Input
            label="Email"
            value={user.email}
            disabled
            readOnly
            className="cursor-not-allowed opacity-80"
          />
          <Input
            label="Profile Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={2}
            required
          />
          <Input
            label="Date of Birth"
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
          />
          <div className="pt-2">
            <Button type="button" onClick={onSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </div>
          {message ? <p className="text-sm text-emerald-600 dark:text-emerald-400">{message}</p> : null}
          {error ? <p className="text-sm text-red-500">{error}</p> : null}
        </div>
      </Card>
    </div>
  )
}
