'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const COLORS = [
  { name: 'Electric Violet', hex: '#6B34F8' },
  { name: 'Turbo Yellow', hex: '#F0E100' },
  { name: 'Success Green', hex: '#22C97A' },
  { name: 'Danger Red', hex: '#E2384A' },
  { name: 'Sky Blue', hex: '#0EA5E9' },
  { name: 'Sunset Orange', hex: '#F97316' },
]

export default function Setup() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [phone, setPhone] = useState('')

  // Profile fields
  const [displayName, setDisplayName] = useState('')
  const [traderType, setTraderType] = useState('retail')
  const [bio, setBio] = useState('')

  // Brand
  const [brandColor, setBrandColor] = useState('#6B34F8')

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setPhone(user.phone)
    }
    getUser()
  }, [router])

  const submitProfile = async () => {
    setError('')
    if (!displayName.trim()) { setError('Enter your display name'); return }
    setStep(2)
  }

  const submitSetup = async () => {
    setError('')
    setLoading(true)

    // 1. Create workspace
    const { data: workspace, error: we } = await supabase
      .from('workspaces')
      .insert({ display_name: displayName, brand_color: brandColor })
      .select()
      .single()

    if (we) { setError(we.message); setLoading(false); return }

    // 2. Create user row
    const { error: ue } = await supabase
      .from('users')
      .insert({
        workspace_id: workspace.id,
        phone_number: phone,
        display_name: displayName,
        trader_type: traderType,
      })

    if (ue) { setError(ue.message); setLoading(false); return }

    setLoading(false)
    setStep(3)
  }

  // Shared styles
  const heading = {
    fontFamily: 'Montserrat, sans-serif',
    fontWeight: 900,
    fontSize: 38,
    color: '#F6F3FF',
    letterSpacing: '-1.5px',
    lineHeight: 1.05,
    margin: '0 0 14px 0',
  }

  const sub = {
    fontFamily: 'Inter, sans-serif',
    fontSize: 15,
    color: '#7A6E95',
    lineHeight: 1.6,
    margin: '0 0 36px 0',
  }

  const label = {
    fontFamily: 'Inter, sans-serif',
    fontSize: 13,
    color: 'rgba(246,243,255,0.5)',
    marginBottom: 8,
    marginLeft: 4,
    display: 'block',
  }

  const inputStyle = {
    width: '100%',
    height: 64,
    background: '#211540',
    border: 'none',
    borderRadius: 16,
    padding: '0 20px',
    fontFamily: 'Inter, sans-serif',
    fontSize: 16,
    color: '#F6F3FF',
    outline: 'none',
    marginBottom: 20,
  }

  const btn = (active = true) => ({
    width: '100%',
    height: 64,
    background: active ? '#6B34F8' : '#2D1F5E',
    color: '#F6F3FF',
    fontFamily: 'Montserrat, sans-serif',
    fontWeight: 800,
    fontSize: 17,
    border: 'none',
    borderRadius: 16,
    cursor: active ? 'pointer' : 'not-allowed',
  })

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#18102B',
        display: 'flex',
        flexDirection: 'column',
        padding: '0 24px',
      }}
    >
      {/* Back */}
      <button
        onClick={() => step === 2 ? setStep(1) : router.push('/login')}
        style={{
          background: 'none',
          border: 'none',
          color: '#F6F3FF',
          fontSize: 24,
          cursor: 'pointer',
          textAlign: 'left',
          padding: '60px 0 0 0',
          marginBottom: 32,
          width: 'fit-content',
        }}
      >
        ←
      </button>

      {/* Step indicator */}
      {step < 3 && (
        <div style={{ display: 'flex', gap: 6, marginBottom: 36 }}>
          {[1, 2].map(s => (
            <div
              key={s}
              style={{
                height: 4,
                flex: s === step ? 2 : 1,
                borderRadius: 2,
                background: s === step ? '#6B34F8' : 'rgba(122,110,149,0.25)',
                transition: 'flex 0.3s',
              }}
            />
          ))}
        </div>
      )}

      {/* ── Step 1: Profile ── */}
      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <h1 style={heading}>Create your<br />profile</h1>
          <p style={sub}>Tell the community who you are.</p>

          <span style={label}>Display name</span>
          <input
            type="text"
            placeholder="e.g. MulaNetworks_ZM"
            value={displayName}
            onChange={e => setDisplayName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submitProfile()}
            style={inputStyle}
          />

          <span style={label}>I am a</span>
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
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
                  background: traderType === t.value ? '#6B34F8' : '#211540',
                  color: traderType === t.value ? '#F6F3FF' : '#7A6E95',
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

          <span style={label}>Bio (optional)</span>
          <textarea
            placeholder="Briefly describe your trading style…"
            value={bio}
            onChange={e => setBio(e.target.value)}
            style={{
              ...inputStyle,
              height: 120,
              padding: '16px 20px',
              resize: 'none',
              lineHeight: 1.6,
            }}
          />

          {error && (
            <p style={{ color: '#E2384A', fontFamily: 'Inter, sans-serif', fontSize: 13, marginBottom: 16 }}>
              {error}
            </p>
          )}

          <button onClick={submitProfile} style={btn()}>
            Next
          </button>
        </div>
      )}

      {/* ── Step 2: Brand colour ── */}
      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <h1 style={heading}>Pick your<br />brand colour</h1>
          <p style={sub}>This shows on your public profile and verified badge.</p>

          {/* Preview card */}
          <div
            style={{
              background: '#211540',
              borderRadius: 18,
              padding: '18px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              marginBottom: 32,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: brandColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 900,
                fontSize: 18,
                color: '#fff',
                flexShrink: 0,
              }}
            >
              {displayName.charAt(0).toUpperCase() || '?'}
            </div>
            <div>
              <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 15, color: '#F6F3FF', margin: 0 }}>
                {displayName || 'Your name'}
              </p>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#7A6E95', margin: '3px 0 0 0' }}>
                {traderType} · FXProof verified
              </p>
            </div>
            <div
              style={{
                marginLeft: 'auto',
                background: brandColor,
                color: '#fff',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 700,
                fontSize: 10,
                padding: '4px 10px',
                borderRadius: 20,
                textTransform: 'uppercase',
                letterSpacing: 0.5,
              }}
            >
              verified
            </div>
          </div>

          {/* Colour swatches */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 12,
              marginBottom: 36,
            }}
          >
            {COLORS.map(c => (
              <button
                key={c.hex}
                onClick={() => setBrandColor(c.hex)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '1',
                    borderRadius: 14,
                    background: c.hex,
                    outline: brandColor === c.hex ? `3px solid ${c.hex}` : 'none',
                    outlineOffset: 3,
                  }}
                />
                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: 10,
                    fontWeight: 600,
                    color: brandColor === c.hex ? c.hex : '#7A6E95',
                  }}
                >
                  {c.name}
                </span>
              </button>
            ))}
          </div>

          {error && (
            <p style={{ color: '#E2384A', fontFamily: 'Inter, sans-serif', fontSize: 13, marginBottom: 16 }}>
              {error}
            </p>
          )}

          <button onClick={submitSetup} disabled={loading} style={btn(!loading)}>
            {loading ? 'Setting up…' : 'Finish setup'}
          </button>
        </div>
      )}

      {/* ── Step 3: Success ── */}
      {step === 3 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,
            textAlign: 'center',
            gap: 0,
          }}
        >
          {/* Icon */}
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 28,
              background: brandColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 32,
              fontFamily: 'Montserrat, sans-serif',
              fontWeight: 900,
              fontSize: 36,
              color: '#fff',
            }}
          >
            ✓
          </div>

          <h1
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontWeight: 900,
              fontSize: 36,
              color: '#F6F3FF',
              letterSpacing: '-1.5px',
              lineHeight: 1.1,
              margin: '0 0 16px 0',
            }}
          >
            Welcome to the<br />layer of truth.
          </h1>

          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 15,
              color: '#7A6E95',
              lineHeight: 1.6,
              maxWidth: 280,
              margin: '0 0 48px 0',
            }}
          >
            Your profile is ready. Start browsing the leaderboard or submit your first verified trade.
          </p>

          <button
            onClick={() => router.push('/dashboard')}
            style={{
              width: '100%',
              height: 64,
              background: brandColor,
              color: '#fff',
              fontFamily: 'Montserrat, sans-serif',
              fontWeight: 800,
              fontSize: 17,
              border: 'none',
              borderRadius: 16,
              cursor: 'pointer',
            }}
          >
            Go to dashboard
          </button>
        </div>
      )}
    </main>
  )
}