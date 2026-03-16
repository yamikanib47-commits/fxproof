'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, getWorkspace } from '@/lib/supabase'

const PAIRS = [
  'EUR/USD', 'GBP/USD', 'XAU/USD', 'GBP/JPY',
  'USD/JPY', 'USD/CAD', 'AUD/USD', 'NZD/USD',
  'EUR/GBP', 'USD/CHF', 'BTC/USD', 'ETH/USD',
]

export default function SubmitTrade() {
  const router = useRouter()
  const [workspace, setWorkspace] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  // Form fields
  const [pair, setPair] = useState('')
  const [entryPrice, setEntryPrice] = useState('')
  const [takeProfit, setTakeProfit] = useState('')
  const [stopLoss, setStopLoss] = useState('')
  const [outcome, setOutcome] = useState('win')
  const [pips, setPips] = useState('')
  const [proofUrl, setProofUrl] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    const load = async () => {
      const { workspace: ws, profile: pr } = await getWorkspace(router)
      if (!ws) return
      setWorkspace(ws)
      setProfile(pr)
      setLoading(false)
    }
    load()
  }, [router])

  const handleSubmit = async () => {
    setError('')
    if (!pair.trim()) { setError('Enter a currency pair'); return }
    if (!pips || isNaN(pips) || parseFloat(pips) <= 0) { setError('Enter a valid pip value greater than 0'); return }

    setSubmitting(true)

    // Get or create provider profile
    let { data: provider } = await supabase
      .from('signal_providers')
      .select('id, total_trades, total_pips, win_rate')
      .eq('workspace_id', workspace.id)
      .single()

    if (!provider) {
      const { data: newProvider, error: pe } = await supabase
        .from('signal_providers')
        .insert({
          workspace_id: workspace.id,
          display_name: profile.display_name,
          trader_type: profile.trader_type,
        })
        .select()
        .single()
      if (pe) { setError(pe.message); setSubmitting(false); return }
      provider = newProvider
    }

    // Insert trade
    const { error: te } = await supabase
      .from('trade_results')
      .insert({
        workspace_id: workspace.id,
        provider_id: provider.id,
        pair: pair.trim().toUpperCase(),
        outcome,
        pips: parseFloat(pips),
        proof_url: proofUrl.trim() || null,
        notes: notes.trim() || null,
      })

    if (te) { setError(te.message); setSubmitting(false); return }

    // Recalculate provider stats
    const { data: allTrades } = await supabase
      .from('trade_results')
      .select('outcome, pips')
      .eq('provider_id', provider.id)

    if (allTrades) {
      const total = allTrades.length
      const wins = allTrades.filter(t => t.outcome === 'win').length
      const totalPips = allTrades.reduce((sum, t) => sum + (t.outcome === 'win' ? t.pips : -t.pips), 0)
      await supabase
        .from('signal_providers')
        .update({
          total_trades: total,
          total_pips: totalPips,
          win_rate: total > 0 ? Math.round((wins / total) * 100) : 0,
        })
        .eq('id', provider.id)
    }

    setSubmitting(false)
    setSuccess(true)
  }

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontFamily: 'Inter, sans-serif', color: '#7A6E95', fontSize: 14 }}>Loading…</p>
      </main>
    )
  }

  const brandColor = workspace?.brand_color || '#6B34F8'

  // Success screen
  if (success) {
    return (
      <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px', textAlign: 'center' }}>
        <div style={{ width: 80, height: 80, borderRadius: 24, background: brandColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, color: '#fff', marginBottom: 28 }}>
          ✓
        </div>
        <h1 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 32, color: '#F6F3FF', letterSpacing: '-1px', margin: '0 0 12px 0' }}>
          Trade submitted
        </h1>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: '#7A6E95', lineHeight: 1.6, maxWidth: 260, margin: '0 0 40px 0' }}>
          Your result is recorded and your win rate has been updated.
        </p>
        <button
          onClick={() => { setSuccess(false); setPair(''); setEntryPrice(''); setTakeProfit(''); setStopLoss(''); setPips(''); setProofUrl(''); setNotes(''); setOutcome('win') }}
          style={{ width: '100%', maxWidth: 320, height: 60, background: brandColor, color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 16, border: 'none', borderRadius: 16, cursor: 'pointer', marginBottom: 14 }}
        >
          Submit another
        </button>
        <button
          onClick={() => router.push('/stats')}
          style={{ width: '100%', maxWidth: 320, height: 60, background: '#211540', color: '#7A6E95', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 16, border: 'none', borderRadius: 16, cursor: 'pointer' }}
        >
          View history
        </button>
      </main>
    )
  }

  const labelStyle = {
    fontFamily: 'Inter, sans-serif',
    fontSize: 13,
    color: 'rgba(246,243,255,0.5)',
    marginBottom: 8,
    marginLeft: 4,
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
  }

  return (
    <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '52px 16px 12px', borderBottom: '1px solid rgba(107,52,248,0.1)' }}>
        <button
          onClick={() => router.back()}
          style={{ width: 44, height: 44, background: 'none', border: 'none', color: brandColor, fontSize: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          ←
        </button>
        <h1 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 18, color: '#F6F3FF', margin: 0 }}>
          FXProof
        </h1>
        <div style={{ width: 44 }} />
      </div>

      <div style={{ padding: '24px 20px', maxWidth: 480, margin: '0 auto', width: '100%' }}>

        <h2 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 28, color: '#F6F3FF', letterSpacing: '-1px', margin: '0 0 6px 0' }}>
          Submit Trade
        </h2>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#7A6E95', margin: '0 0 28px 0', lineHeight: 1.6 }}>
          Enter signal details. This updates your public win rate.
        </p>

        {/* Pair */}
        <span style={labelStyle}>Pair</span>
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <input
            type="text"
            placeholder="e.g. EUR/USD"
            value={pair}
            onChange={e => setPair(e.target.value)}
            style={{ ...inputStyle }}
          />
          <span style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: '#7A6E95', fontSize: 16 }}>💱</span>
        </div>

        {/* Quick pair chips */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {['EUR/USD', 'GBP/USD', 'XAU/USD', 'GBP/JPY', 'USD/JPY'].map(p => (
            <button
              key={p}
              onClick={() => setPair(p)}
              style={{
                background: pair === p ? brandColor : '#211540',
                color: pair === p ? '#fff' : '#7A6E95',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600,
                fontSize: 12,
                padding: '6px 12px',
                borderRadius: 20,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Entry Price */}
        <span style={labelStyle}>Entry Price</span>
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <input
            type="text"
            placeholder="0.0000"
            value={entryPrice}
            onChange={e => setEntryPrice(e.target.value)}
            style={{ ...inputStyle }}
          />
        </div>

        {/* TP + SL */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div>
            <span style={labelStyle}>Take Profit</span>
            <input
              type="text"
              placeholder="0.0000"
              value={takeProfit}
              onChange={e => setTakeProfit(e.target.value)}
              style={{ ...inputStyle, width: '100%' }}
            />
          </div>
          <div>
            <span style={labelStyle}>Stop Loss</span>
            <input
              type="text"
              placeholder="0.0000"
              value={stopLoss}
              onChange={e => setStopLoss(e.target.value)}
              style={{ ...inputStyle, width: '100%' }}
            />
          </div>
        </div>

        {/* Outcome */}
        <span style={labelStyle}>Outcome</span>
        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          {['win', 'loss'].map(o => (
            <button
              key={o}
              onClick={() => setOutcome(o)}
              style={{
                flex: 1,
                height: 56,
                borderRadius: 14,
                border: 'none',
                background: outcome === o
                  ? o === 'win' ? '#22C97A' : '#E2384A'
                  : '#211540',
                color: outcome === o ? '#fff' : '#7A6E95',
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 800,
                fontSize: 15,
                cursor: 'pointer',
              }}
            >
              {o === 'win' ? '✓ Win' : '✗ Loss'}
            </button>
          ))}
        </div>

        {/* Pips */}
        <span style={labelStyle}>Pips</span>
        <input
          type="number"
          inputMode="decimal"
          placeholder="e.g. 45"
          value={pips}
          onChange={e => setPips(e.target.value)}
          style={{ ...inputStyle, marginBottom: 16, display: 'block' }}
        />

        {/* Proof URL */}
        <span style={labelStyle}>MyFXBook Proof URL</span>
        <div style={{ position: 'relative', marginBottom: 4 }}>
          <input
            type="url"
            placeholder="https://myfxbook.com/members/…"
            value={proofUrl}
            onChange={e => setProofUrl(e.target.value)}
            style={{ ...inputStyle }}
          />
          <span style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: '#7A6E95', fontSize: 16 }}>🔗</span>
        </div>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, color: '#7A6E95', textTransform: 'uppercase', letterSpacing: 1, margin: '6px 0 16px 4px' }}>
          Verification required for verified badge
        </p>

        {/* Notes */}
        <span style={labelStyle}>Notes (optional)</span>
        <textarea
          placeholder="Brief trade summary…"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          style={{ ...inputStyle, height: 100, padding: '14px 16px', resize: 'none', lineHeight: 1.6, display: 'block', marginBottom: 16 }}
        />

        {error && (
          <p style={{ color: '#E2384A', fontFamily: 'Inter, sans-serif', fontSize: 13, marginBottom: 16 }}>
            {error}
          </p>
        )}

        {/* Signal preview card */}
        <div style={{ background: 'rgba(107,52,248,0.06)', borderRadius: 16, padding: '16px', marginBottom: 24, border: '1px solid rgba(107,52,248,0.12)' }}>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, color: brandColor, textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: 700, margin: '0 0 12px 0' }}>
            Signal Preview
          </p>
          <div style={{ background: '#211540', borderRadius: 12, padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 18, color: '#F6F3FF', margin: '0 0 4px 0' }}>
                {pair || 'EUR/USD'}
              </p>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#7A6E95', margin: 0 }}>
                {entryPrice ? `Entry: ${entryPrice}` : 'Waiting for entry…'}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              {takeProfit && <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#22C97A', margin: '0 0 2px 0' }}>TP: {takeProfit}</p>}
              {stopLoss && <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#E2384A', margin: 0 }}>SL: {stopLoss}</p>}
              {!takeProfit && !stopLoss && (
                <div style={{ display: 'flex', gap: 6 }}>
                  {[1,2,3].map(i => <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: 'rgba(107,52,248,0.3)' }} />)}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          style={{
            width: '100%',
            height: 60,
            background: submitting ? '#2D1F5E' : brandColor,
            color: '#fff',
            fontFamily: 'Montserrat, sans-serif',
            fontWeight: 800,
            fontSize: 17,
            border: 'none',
            borderRadius: 16,
            cursor: submitting ? 'not-allowed' : 'pointer',
            marginBottom: 40,
          }}
        >
          {submitting ? 'Submitting…' : 'Post Signal'}
        </button>

      </div>
    </main>
  )
}