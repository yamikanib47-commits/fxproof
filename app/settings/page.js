'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, getWorkspace, isPlanActive } from '@/lib/supabase'
import { BottomNav } from '@/app/dashboard/page'

export default function Settings() {
  const router = useRouter()
  const [workspace, setWorkspace] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')

  useEffect(() => {
    const load = async () => {
      const { workspace: ws, profile: pr } = await getWorkspace(router)
      if (!ws) return
      setWorkspace(ws)
      setProfile(pr)
      setDisplayName(pr?.display_name || '')
      setLoading(false)
    }
    load()
  }, [router])

  const saveProfile = async () => {
    if (!displayName.trim()) return
    setSaving(true)
    await supabase
      .from('users')
      .update({ display_name: displayName.trim() })
      .eq('id', profile.id)
    await supabase
      .from('workspaces')
      .update({ display_name: displayName.trim() })
      .eq('id', workspace.id)
    setSaving(false)
    setEditing(false)
    setSaveMsg('Saved!')
    setTimeout(() => setSaveMsg(''), 2000)
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontFamily: 'Inter, sans-serif', color: '#7A6E95', fontSize: 14 }}>Loading…</p>
      </main>
    )
  }

  const brandColor = workspace?.brand_color || '#6B34F8'
  const planActive = isPlanActive(workspace)
  const initial = profile?.display_name?.charAt(0).toUpperCase() || '?'

  const planLabel = () => {
    if (workspace?.plan === 'free') return 'Free'
    if (workspace?.plan === 'daily') return 'Daily Bundle'
    if (workspace?.plan === 'weekly') return 'Weekly Bundle'
    if (workspace?.plan === 'monthly') return 'Monthly Bundle'
    return workspace?.plan
  }

  const planExpiry = () => {
    if (!workspace?.plan_expires_at) return 'N/A'
    const d = new Date(workspace.plan_expires_at)
    return d.toLocaleDateString('en-ZM', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  return (
    <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', flexDirection: 'column', paddingBottom: 100 }}>

      {/* Header */}
      <header style={{ position: 'sticky', top: 0, zIndex: 10, background: '#18102B', padding: '52px 24px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            onClick={() => router.back()}
            style={{ background: 'none', border: 'none', color: '#F6F3FF', fontSize: 22, cursor: 'pointer' }}
          >
            ←
          </button>
          <h1 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 22, color: '#F6F3FF', margin: 0, letterSpacing: '-0.5px' }}>
            Settings
          </h1>
        </div>
        {saveMsg && (
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#22C97A' }}>
            {saveMsg}
          </span>
        )}
      </header>

      <div style={{ padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>

        {/* Profile card */}
        <div style={{ background: '#211540', borderRadius: 18, padding: '18px 16px', display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 60, height: 60, borderRadius: '50%', background: brandColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 24, color: '#fff', flexShrink: 0, border: `3px solid ${brandColor}` }}>
            {initial}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            {editing ? (
              <input
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && saveProfile()}
                autoFocus
                style={{ background: '#18102B', border: 'none', outline: 'none', fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 17, color: '#F6F3FF', width: '100%', borderRadius: 8, padding: '4px 8px' }}
              />
            ) : (
              <h2 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 17, color: '#F6F3FF', margin: '0 0 6px 0' }}>
                {profile?.display_name}
              </h2>
            )}
            <span style={{ background: brandColor, color: '#fff', fontFamily: 'Inter, sans-serif', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              {profile?.trader_type || 'Trader'}
            </span>
          </div>
          <button
            onClick={() => editing ? saveProfile() : setEditing(true)}
            style={{ background: 'none', border: 'none', color: brandColor, cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 13 }}
          >
            {saving ? '…' : editing ? 'Save' : 'Edit'}
          </button>
        </div>

        {/* Menu items */}
        <div style={{ background: '#211540', borderRadius: 18, overflow: 'hidden' }}>
          {[
            { icon: '👤', label: 'Edit Profile', action: () => setEditing(true) },
            { icon: '🛡', label: 'Security', action: () => {} },
            { icon: '🔔', label: 'Notification Settings', action: () => {} },
          ].map((item, i, arr) => (
            <div
              key={item.label}
              onClick={item.action}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '16px 18px',
                borderBottom: i < arr.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 18 }}>{item.icon}</span>
                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: '#F6F3FF', fontWeight: 500 }}>
                  {item.label}
                </span>
              </div>
              <span style={{ color: '#7A6E95', fontSize: 18 }}>›</span>
            </div>
          ))}
        </div>

        {/* Plan card */}
        <div style={{ background: '#211540', borderRadius: 18, padding: '20px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <div>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 6px 0', fontWeight: 600 }}>
                Subscription Status
              </p>
              <h3 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 20, color: '#F6F3FF', margin: '0 0 4px 0' }}>
                {planLabel()}
              </h3>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#7A6E95', margin: 0 }}>
                Expires: <span style={{ color: planActive ? '#22C97A' : '#F6F3FF' }}>{planExpiry()}</span>
              </p>
            </div>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: brandColor + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
              ⭐
            </div>
          </div>

          <button
            onClick={() => router.push('/recharge')}
            style={{ width: '100%', height: 56, background: '#F0E100', color: '#18102B', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 15, border: 'none', borderRadius: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            ⚡ {planActive ? 'Manage Bundle' : 'Upgrade to Weekly Bundle'}
          </button>
        </div>

        {/* Brand colour picker */}
        <div style={{ background: '#211540', borderRadius: 18, padding: '20px 18px' }}>
          <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 15, color: '#F6F3FF', margin: '0 0 16px 0' }}>
            Brand Colour
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10 }}>
            {['#6B34F8', '#F0E100', '#22C97A', '#E2384A', '#0EA5E9', '#F97316'].map(c => (
              <button
                key={c}
                onClick={async () => {
                  await supabase.from('workspaces').update({ brand_color: c }).eq('id', workspace.id)
                  setWorkspace(prev => ({ ...prev, brand_color: c }))
                  setSaveMsg('Colour saved!')
                  setTimeout(() => setSaveMsg(''), 2000)
                }}
                style={{
                  aspectRatio: '1',
                  borderRadius: 12,
                  background: c,
                  border: 'none',
                  cursor: 'pointer',
                  outline: brandColor === c ? `3px solid ${c}` : 'none',
                  outlineOffset: 3,
                }}
              />
            ))}
          </div>
        </div>

        {/* Secondary menu */}
        <div style={{ background: '#211540', borderRadius: 18, overflow: 'hidden' }}>
          <div
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px', borderBottom: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 18 }}>❓</span>
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: '#F6F3FF', fontWeight: 500 }}>Support & FAQ</span>
            </div>
            <span style={{ color: '#7A6E95', fontSize: 18 }}>↗</span>
          </div>

          <div
            onClick={signOut}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 18px', cursor: 'pointer' }}
          >
            <span style={{ fontSize: 18 }}>🚪</span>
            <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: '#E2384A', fontWeight: 600 }}>
              Sign out
            </span>
          </div>
        </div>

        {/* App version */}
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', textAlign: 'center', padding: '8px 0', textTransform: 'uppercase', letterSpacing: 1 }}>
          FXProof v1.0 · Built for African traders
        </p>

      </div>

      <BottomNav active="settings" brandColor={brandColor} router={router} />
    </main>
  )
}