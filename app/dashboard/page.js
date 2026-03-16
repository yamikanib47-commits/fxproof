'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, getWorkspace, isPlanActive } from '@/lib/supabase'

export default function Dashboard() {
  const router = useRouter()
  const [workspace, setWorkspace] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [providers, setProviders] = useState([])

  useEffect(() => {
    const load = async () => {
      const { workspace: ws, profile: pr } = await getWorkspace(router)
      if (!ws) return
      setWorkspace(ws)
      setProfile(pr)

      const { data: providerData } = await supabase
        .from('signal_providers')
        .select('id, display_name, win_rate, total_trades, verified, trader_type')
        .order('win_rate', { ascending: false })
        .limit(5)

      if (providerData) setProviders(providerData)
      setLoading(false)
    }
    load()
  }, [router])

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontFamily: 'Inter, sans-serif', color: '#7A6E95', fontSize: 14 }}>Loading…</p>
      </main>
    )
  }

  const brandColor = workspace?.brand_color || '#6B34F8'
  const planActive = isPlanActive(workspace)

  return (
    <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', flexDirection: 'column', paddingBottom: 100 }}>

      {/* Header */}
      <header style={{ position: 'sticky', top: 0, zIndex: 10, background: '#18102B', padding: '52px 24px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: '#211540', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <span style={{ color: '#F6F3FF', fontSize: 20, lineHeight: 1 }}>☰</span>
        </div>
        <h1 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 22, color: '#F6F3FF', margin: 0, letterSpacing: '-0.5px' }}>
          Leaderboard
        </h1>
        <div
          style={{ width: 40, height: 40, borderRadius: 12, background: brandColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 16, color: '#fff', cursor: 'pointer' }}
          onClick={() => router.push('/settings')}
        >
          {profile?.display_name?.charAt(0).toUpperCase() || '?'}
        </div>
      </header>

      <div style={{ padding: '8px 24px 0', flex: 1 }}>

        {/* Section label */}
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', textTransform: 'uppercase', letterSpacing: 1.5, margin: '0 0 12px 0', fontWeight: 600 }}>
          Top Signal Provider
        </p>

        {/* #1 Hero card */}
        {providers[0] && (
          <div
            style={{ background: '#F0E100', borderRadius: 18, padding: '22px 20px', marginBottom: 28, cursor: 'pointer' }}
            onClick={() => router.push(`/provider/${providers[0].id}`)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', background: 'rgba(0,0,0,0.08)', borderRadius: 20, padding: '3px 10px', width: 'fit-content' }}>
                  <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, fontWeight: 700, color: '#18102B', textTransform: 'uppercase', letterSpacing: 0.5 }}>#1 Verified</span>
                </div>
                <h2 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 26, color: '#18102B', margin: 0, letterSpacing: '-0.5px' }}>
                  {providers[0].display_name}
                </h2>
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: 'rgba(24,16,43,0.65)', margin: 0 }}>
                  Win Rate: <span style={{ color: '#18102B', fontWeight: 800, fontSize: 20 }}>{providers[0].win_rate}%</span>
                </p>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(0,0,0,0.06)', borderRadius: 10, padding: '6px 12px', width: 'fit-content', marginTop: 8 }}>
                  <span style={{ color: '#18102B', fontSize: 13 }}>✓</span>
                  <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 700, color: '#18102B' }}>Verified Provider</span>
                </div>
              </div>
              <div style={{ width: 80, height: 80, borderRadius: 16, background: '#6B34F8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 32, color: '#fff', flexShrink: 0 }}>
                {providers[0].display_name?.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        )}

        {/* Ranking list label */}
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', textTransform: 'uppercase', letterSpacing: 1.5, margin: '0 0 12px 0', fontWeight: 600 }}>
          Ranking List
        </p>

        {/* Providers 2–5 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {providers.slice(1).map((p, i) => (
            <div
              key={p.id}
              style={{ background: '#211540', borderRadius: 18, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }}
              onClick={() => router.push(`/provider/${p.id}`)}
            >
              <span style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 15, color: '#7A6E95', width: 18, flexShrink: 0 }}>
                {i + 2}
              </span>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: brandColor + '40', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 16, color: '#fff', flexShrink: 0 }}>
                {p.display_name?.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 14, color: '#F6F3FF', margin: '0 0 3px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.display_name}
                </p>
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', margin: 0 }}>
                  <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: p.verified ? '#22C97A' : '#E2384A', marginRight: 5, verticalAlign: 'middle' }} />
                  {p.verified ? 'Verified' : 'Unverified'} · {p.total_trades} trades
                </p>
              </div>
              <div style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 16, color: brandColor }}>
                {planActive ? `${p.win_rate}%` : '—%'}
              </div>
            </div>
          ))}
        </div>

        {/* Empty state */}
        {providers.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#7A6E95', margin: '0 0 16px 0' }}>
              No providers yet. Be the first.
            </p>
            <button
              onClick={() => router.push('/submit')}
              style={{ background: brandColor, color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 14, padding: '12px 24px', borderRadius: 14, border: 'none', cursor: 'pointer' }}
            >
              + Submit trade
            </button>
          </div>
        )}

        {/* Bundle CTA */}
        {!planActive && (
          <div style={{ marginTop: 20, background: '#211540', borderRadius: 20, padding: '16px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 13, color: '#F6F3FF', margin: '0 0 3px 0' }}>
                Unlock full stats + contacts
              </p>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', margin: 0 }}>
                Weekly bundle · K20 via Airtel / MTN
              </p>
            </div>
            <button
              onClick={() => router.push('/recharge')}
              style={{ background: '#F0E100', color: '#18102B', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 12, padding: '10px 16px', borderRadius: 12, border: 'none', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              Buy bundle
            </button>
          </div>
        )}

      </div>

      <BottomNav active="ranks" brandColor={brandColor} router={router} />
    </main>
  )
}

export function BottomNav({ active, brandColor, router }) {
  const items = [
    { key: 'ranks', label: 'Ranks', icon: '🏆', href: '/dashboard' },
    { key: 'stats', label: 'Stats', icon: '📊', href: '/stats' },
    { key: 'center', label: '', icon: '+', href: '/submit' },
    { key: 'reports', label: 'Reports', icon: '⚠️', href: '/reports' },
    { key: 'settings', label: 'Settings', icon: '⚙️', href: '/settings' },
  ]

  return (
    <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#211540', display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '12px 20px 28px' }}>
      {items.map(item => {
        const isCenter = item.key === 'center'
        const isActive = item.key === active
        return (
          <button
            key={item.key}
            onClick={() => router.push(item.href)}
            style={{
              background: isCenter ? brandColor : 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              width: isCenter ? 52 : 'auto',
              height: isCenter ? 52 : 'auto',
              borderRadius: isCenter ? 16 : 0,
              justifyContent: 'center',
              marginTop: isCenter ? -10 : 0,
              padding: isCenter ? 0 : '0 8px',
            }}
          >
            <span style={{ fontSize: isCenter ? 24 : 18, color: isCenter ? '#fff' : 'inherit' }}>
              {item.icon}
            </span>
            {!isCenter && (
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 9, color: isActive ? brandColor : '#7A6E95', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                {item.label}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}