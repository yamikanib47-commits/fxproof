'use client'
import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, getWorkspace, isPlanActive } from '@/lib/supabase'

function relativeTime(ts) {
  const diff = Date.now() - new Date(ts).getTime()
  const mins = Math.floor(diff / 60000)
  const hrs = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  if (hrs < 24) return `${hrs}h ago`
  if (days === 1) return 'Yesterday'
  return `${days} days ago`
}

const BARS = [40, 60, 45, 70, 55, 85, 95]

export default function ProviderProfile({ params }) {
  const router = useRouter()
  const { id } = React.use(params)
  const [workspace, setWorkspace] = useState(null)
  const [loading, setLoading] = useState(true)
  const [provider, setProvider] = useState(null)
  const [trades, setTrades] = useState([])
  const [planActive, setPlanActive] = useState(false)
  const [showPaywall, setShowPaywall] = useState(false)

  useEffect(() => {
    const load = async () => {
      const { workspace: ws } = await getWorkspace(router)
      if (!ws) return
      setWorkspace(ws)
      setPlanActive(isPlanActive(ws))

      const { data: prov, error: pe } = await supabase
        .from('signal_providers')
        .select('*')
        .eq('id', id)
        .single()

      console.log('provider:', prov, 'error:', pe)

      if (!prov) {
        console.log('No provider found for id:', id)
        router.push('/dashboard')
        return
      }

      setProvider(prov)

      const { data: tradeData } = await supabase
        .from('trade_results')
        .select('*')
        .eq('provider_id', id)
        .order('created_at', { ascending: false })
        .limit(10)

      setTrades(tradeData || [])
      setLoading(false)
    }
    load()
  }, [router, id])

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontFamily: 'Inter, sans-serif', color: '#7A6E95', fontSize: 14 }}>Loading…</p>
      </main>
    )
  }

  const brandColor = workspace?.brand_color || '#6B34F8'
  const providerColor = brandColor
  const initial = provider?.display_name?.charAt(0).toUpperCase() || '?'
  const winRate = provider?.win_rate || 0
  const totalTrades = provider?.total_trades || 0
  const totalPips = provider?.total_pips || 0

  return (
    <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', flexDirection: 'column', paddingBottom: 40 }}>

      {/* Nav */}
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '52px 16px 12px', position: 'sticky', top: 0, zIndex: 10, background: '#18102B' }}>
        <button
          onClick={() => router.back()}
          style={{ width: 40, height: 40, borderRadius: 12, background: '#211540', border: 'none', color: '#F6F3FF', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          ←
        </button>
        <h1 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 17, color: '#F6F3FF', margin: 0 }}>
          Provider Profile
        </h1>
        <button
          onClick={() => router.push(`/reports/new?provider=${id}`)}
          style={{ width: 40, height: 40, borderRadius: 12, background: '#211540', border: 'none', color: '#F6F3FF', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          ⋮
        </button>
      </nav>

      {/* Profile header */}
      <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 24px 32px' }}>
        <div style={{ position: 'relative', marginBottom: 20 }}>
          <div style={{ width: 100, height: 100, borderRadius: '50%', background: providerColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 40, color: '#fff', border: `4px solid ${providerColor}` }}>
            {initial}
          </div>
          {provider?.verified && (
            <div style={{ position: 'absolute', bottom: 2, right: 2, width: 28, height: 28, borderRadius: '50%', background: providerColor, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid #18102B', fontSize: 13, color: '#fff' }}>
              ✓
            </div>
          )}
        </div>

        <h2 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 26, color: '#F6F3FF', margin: '0 0 10px 0', letterSpacing: '-0.5px', textAlign: 'center' }}>
          {provider?.display_name}
        </h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28 }}>
          <span style={{ background: providerColor + '25', color: providerColor, fontFamily: 'Inter, sans-serif', fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 20, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {provider?.verified ? 'Verified Provider' : provider?.trader_type || 'Trader'}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 400 }}>
          <button
            onClick={() => planActive ? alert('Channel link coming soon') : setShowPaywall(true)}
            style={{ width: '100%', height: 56, background: providerColor, color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 15, border: 'none', borderRadius: 16, cursor: 'pointer' }}
          >
            Join Channel
          </button>
          <button
            onClick={() => planActive ? alert('Contact info coming soon') : setShowPaywall(true)}
            style={{ width: '100%', height: 56, background: '#211540', color: '#F6F3FF', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 15, border: 'none', borderRadius: 16, cursor: 'pointer' }}
          >
            Contact Provider
          </button>
        </div>

        {showPaywall && (
          <div style={{ width: '100%', maxWidth: 400, background: '#211540', borderRadius: 16, padding: '18px', marginTop: 16 }}>
            <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 14, color: '#F6F3FF', margin: '0 0 6px 0' }}>
              This needs a bundle
            </p>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#7A6E95', margin: '0 0 16px 0' }}>
              Weekly bundle · K20 via Airtel / MTN
            </p>
            <button
              onClick={() => router.push('/recharge')}
              style={{ width: '100%', height: 52, background: '#F0E100', color: '#18102B', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 14, border: 'none', borderRadius: 12, cursor: 'pointer' }}
            >
              Buy bundle
            </button>
          </div>
        )}
      </section>

      {/* Stats grid */}
      <section style={{ padding: '0 16px 28px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          {[
            { label: 'Win Rate', val: `${winRate}%`, color: winRate >= 60 ? '#22C97A' : winRate >= 40 ? '#F0E100' : '#E2384A' },
            { label: 'Total Trades', val: totalTrades.toLocaleString(), color: '#F6F3FF' },
            { label: 'Total Pips', val: totalPips >= 0 ? `+${totalPips}` : `${totalPips}`, color: totalPips >= 0 ? '#22C97A' : '#E2384A' },
          ].map(s => (
            <div key={s.label} style={{ background: '#211540', borderRadius: 16, padding: '16px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, color: '#7A6E95', textTransform: 'uppercase', letterSpacing: 0.8, margin: '0 0 8px 0' }}>
                {s.label}
              </p>
              <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 22, color: s.color, margin: 0, letterSpacing: '-0.5px' }}>
                {s.val}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Performance chart */}
      <section style={{ padding: '0 16px 28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 15, color: '#F6F3FF', margin: 0 }}>
            Performance Overview
          </p>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#7A6E95', margin: 0 }}>Last 30 days</p>
        </div>
        <div style={{ background: '#211540', borderRadius: 18, padding: '18px 16px' }}>
          <div style={{ height: 120, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 6 }}>
            {BARS.map((h, i) => (
              <div
                key={i}
                style={{ flex: 1, height: `${h}%`, borderRadius: '4px 4px 0 0', background: i === BARS.length - 1 ? providerColor : providerColor + '50' }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Recent signals */}
      <section style={{ padding: '0 16px' }}>
        <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 15, color: '#F6F3FF', margin: '0 0 14px 0' }}>
          Recent Signals
        </p>

        {trades.length === 0 ? (
          <div style={{ background: '#211540', borderRadius: 16, padding: '24px', textAlign: 'center' }}>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#7A6E95', margin: 0 }}>
              No trades submitted yet.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {trades.map(t => (
              <div key={t.id} style={{ background: '#211540', borderRadius: 16, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: t.outcome === 'win' ? 'rgba(34,201,122,0.15)' : 'rgba(226,56,74,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                  {t.outcome === 'win' ? '📈' : '📉'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 14, color: '#F6F3FF', margin: '0 0 3px 0' }}>
                    {t.pair}
                  </p>
                  <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', margin: 0 }}>
                    {relativeTime(t.created_at)}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 15, color: t.outcome === 'win' ? '#22C97A' : '#E2384A', margin: '0 0 3px 0' }}>
                    {t.outcome === 'win' ? '+' : '-'}{Math.abs(t.pips)} pips
                  </p>
                  {t.proof_url ? (
                    <a href={t.proof_url} target="_blank" rel="noreferrer" style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, fontWeight: 700, color: providerColor, textDecoration: 'none' }}>
                      View proof ↗
                    </a>
                  ) : (
                    <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', margin: 0 }}>
                      {t.outcome === 'win' ? 'TP Hit' : 'SL Hit'}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={() => router.push(`/reports/new?provider=${id}`)}
          style={{ width: '100%', marginTop: 24, height: 52, background: 'rgba(226,56,74,0.1)', color: '#E2384A', fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 14, border: 'none', borderRadius: 16, cursor: 'pointer' }}
        >
          ⚠ Report this provider
        </button>
      </section>

    </main>
  )
}