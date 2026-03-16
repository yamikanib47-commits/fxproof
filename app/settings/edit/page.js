'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, getWorkspace } from '@/lib/supabase'

export default function EditProfile() {
  const router = useRouter()
  const [workspace, setWorkspace] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  // Form fields
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [location, setLocation] = useState('')
  const [bio, setBio] = useState('')
  const [traderType, setTraderType] = useState('retail')

  useEffect(() => {
    const load = async () => {
      const { workspace: ws, profile: pr } = await getWorkspace(router)
      if (!ws) return
      setWorkspace(ws)
      setProfile(pr)
      setDisplayName(pr?.display_name || '')
      setEmail(pr?.email || '')
      setLocation(pr?.location || '')
      setBio(pr?.bio || '')
      setTraderType(pr?.trader_type || 'retail')
      setLoading(false)
    }
    load()
  }, [router])

  const save = async () => {
    setError('')
    if (!displayName.trim()) { setError('Display name is required'); return }
    setSaving(true)

    const { error: ue } = await supabase
      .from('users')
      .update({
        display_name: displayName.trim(),
        email: email.trim() || null,
        location: location.trim() || null,
        bio: bio.trim() || null,
        trader_type: traderType,
      })
      .eq('id', profile.id)

    if (ue) { setError(ue.message); setSaving(false); return }

    await supabase
      .from('workspaces')
      .update({ display_name: displayName.trim() })
      .eq('id', workspace.id)

    setSaving(false)
    setSaved(true)
    setTimeout(() => { setSaved(false); router.push('/settings') }, 1200)
  }

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontFamily: 'Inter, sans-serif', color: '#7A6E95', fontSize: 14 }}>Loading…</p>
      </main>
    )
  }

  const brandColor = workspace?.brand_color || '#6B34F8'
  const initial = displayName?.charAt(0).toUpperCase() || '?'

  const labelStyle = {
    fontFamily: 'Inter, sans-serif',
    fontSize: 13,
    color: 'rgba(246,243,255,0.6)',
    marginBottom: 8,
    display: 'block',
  }

  const inputStyle = {
    width: '100%',
    height: 56,
    background: '#211540',
    border: 'none',
    borderRadius: 14,
    padding: '0 16px',
    fontFamily: 'Inter, sans-serif',
    fontSize: 15,
    color: '#F6F3FF',
    outline: 'none',
    display: 'block',
    marginBottom: 16,
  }

  return (
    <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '52px 20px 16px' }}>
        <button
          onClick={() => router.back()}
          style={{ width: 40, height: 40, borderRadius: 12, background: '#211540', border: 'none', color: '#F6F3FF', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          ←
        </button>
        <h1 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 18, color: '#F6F3FF', margin: 0 }}>
          Edit Profile
        </h1>
        <div style={{ width: 40 }} />
      </div>

      {/* Avatar */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 20px 28px' }}>
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <div style={{ width: 100, height: 100, borderRadius: '50%', background: brandColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 40, color: '#fff', border: `4px solid #211540` }}>
            {initial}
          </div>
          <div style={{ position: 'absolute', bottom: 2, right: 2, width: 30, height: 30, borderRadius: '50%', background: brandColor, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid #18102B', fontSize: 14, color: '#fff', cursor: 'pointer' }}>
            ✎
          </div>
        </div>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#7A6E95' }}>
          Change Profile Photo
        </p>
      </div>

      {/* Form */}
      <div style={{ padding: '0 20px', flex: 1 }}>

        {/* Display name */}
        <span style={labelStyle}>Display Name</span>
        <input
          type="text"
          placeholder="Your name or handle"
          value={displayName}
          onChange={e => setDisplayName(e.target.value)}
          style={inputStyle}
        />

        {/* Trader type */}
        <span style={labelStyle}>I am a</span>
        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          {[
            { value: 'retail', label: 'Retail trader' },
            { value: 'provider', label: 'Signal provider' },
            { value: 'prop', label: 'Prop trader' },
          ].map(t => (
            <button
              key={t.value}
              onClick={() => setTraderType(t.value)}
              style={{
                flex: 1,
                height: 48,
                borderRadius: 12,
                border: 'none',
                background: traderType === t.value ? brandColor : '#211540',
                color: traderType === t.value ? '#fff' : '#7A6E95',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 500,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Email */}
        <span style={labelStyle}>Email Address</span>
        <input
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          style={inputStyle}
        />

        {/* Location */}
        <span style={labelStyle}>Location</span>
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <input
            type="text"
            placeholder="City, Country"
            value={location}
            onChange={e => setLocation(e.target.value)}
            style={{ ...inputStyle, marginBottom: 0, paddingRight: 40 }}
          />
          <span style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: '#7A6E95', fontSize: 16 }}>
            📍
          </span>
        </div>

        {/* Bio */}
        <span style={labelStyle}>Bio</span>
        <textarea
          placeholder="Tell the community about your trading style…"
          value={bio}
          onChange={e => setBio(e.target.value)}
          style={{ ...inputStyle, height: 120, padding: '14px 16px', resize: 'none', lineHeight: 1.6 }}
        />

        {error && (
          <p style={{ color: '#E2384A', fontFamily: 'Inter, sans-serif', fontSize: 13, marginBottom: 16 }}>
            {error}
          </p>
        )}

        {/* Save button */}
        <button
          onClick={save}
          disabled={saving || saved}
          style={{
            width: '100%',
            height: 60,
            background: saved ? '#22C97A' : saving ? '#2D1F5E' : brandColor,
            color: '#fff',
            fontFamily: 'Montserrat, sans-serif',
            fontWeight: 800,
            fontSize: 17,
            border: 'none',
            borderRadius: 16,
            cursor: saving || saved ? 'not-allowed' : 'pointer',
            marginBottom: 40,
            transition: 'background 0.2s',
          }}
        >
          {saved ? '✓ Saved' : saving ? 'Saving…' : 'Save Changes'}
        </button>

      </div>
    </main>
  )
}