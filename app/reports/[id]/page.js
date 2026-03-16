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

export default function ReportDetail({ params }) {
  const router = useRouter()
  const { id } = React.use(params)
  const [workspace, setWorkspace] = useState(null)
  const [loading, setLoading] = useState(true)
  const [report, setReport] = useState(null)
  const [provider, setProvider] = useState(null)
  const [upvoted, setUpvoted] = useState(false)
  const [planActive, setPlanActive] = useState(false)

  useEffect(() => {
    const load = async () => {
      const { workspace: ws } = await getWorkspace(router)
      if (!ws) return
      setWorkspace(ws)
      setPlanActive(isPlanActive(ws))

      const { data: rep } = await supabase
        .from('scam_reports')
        .select('*, signal_providers(id, display_name, win_rate, total_trades)')
        .eq('id', id)
        .single()

      if (!rep) { router.push('/reports'); return }
      setReport(rep)
      setProvider(rep.signal_providers)
      setLoading(false)
    }
    load()
  }, [router, id])

  const upvote = async () => {
    if (upvoted) return
    await supabase
      .from('scam_reports')
      .update({ upvotes: (report.upvotes || 0) + 1 })
      .eq('id', id)
    setReport(prev => ({ ...prev, upvotes: prev.upvotes + 1 }))
    setUpvoted(true)
  }

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontFamily: 'Inter, sans-serif', color: '#7A6E95', fontSize: 14 }}>Loading…</p>
      </main>
    )
  }

  const brandColor = workspace?.brand_color || '#6B34F8'
  const confirmed = report.upvotes >= 3

  return (
    <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', flexDirection: 'column', paddingBottom: 40 }}>

      <header style={{ position: 'sticky', top: 0, zIndex: 10, background: '#18102B', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '52px 16px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <button
          onClick={() => router.back()}
          style={{ width: 40, height: 40, borderRadius: 12, background: '#211540', border: 'none', color: '#F6F3FF', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          ←
        </button>
        <h1 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 17, color: '#F6F3FF', margin: 0 }}>
          {provider?.display_name}
        </h1>
        <div style={{ width: 40 }} />
      </header>

      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ background: '#E2384A', borderRadius: 18, padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <span style={{ fontSize: 44, marginBottom: 8 }}>⚠</span>
          <h2 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 28, color: '#fff', margin: '0 0 6px 0', letterSpacing: '-0.5px' }}>
            SCAM ALERT
          </h2>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase', letterSpacing: 1.5, margin: 0 }}>
            {confirmed ? 'Confirmed · High Risk Provider' : 'Under Community Review'}
          </p>
        </div>
      </div>

      <section style={{ padding: '16px' }}>
        <div style={{ background: '#211540', borderRadius: 18, padding: '18px' }}>
          <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 14, color: brandColor, margin: '0 0 12px 0', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            📋 The Report
          </p>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#F6F3FF', lineHeight: 1.7, margin: '0 0 14px 0' }}>
            {report.reason}
          </p>
          {report.evidence_url && (
            <a href={report.evidence_url} target="_blank" rel="noreferrer" style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 700, color: brandColor, textDecoration: 'none' }}>
              View evidence ↗
            </a>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#7A6E95' }}>
              Filed {relativeTime(report.created_at)}
            </span>
            <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#7A6E95' }}>
              👍 {report.upvotes} confirmations
            </span>
          </div>
        </div>
      </section>

      {provider && (
        <section style={{ padding: '0 16px 16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div style={{ background: '#211540', borderRadius: 16, padding: '16px', borderLeft: '4px solid #E2384A' }}>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, color: '#7A6E95', textTransform: 'uppercase', letterSpacing: 0.8, margin: '0 0 6px 0' }}>Win Rate</p>
              <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 24, color: '#F6F3FF', margin: 0 }}>{provider.win_rate || 0}%</p>
            </div>
            <div style={{ background: '#211540', borderRadius: 16, padding: '16px', borderLeft: `4px solid ${brandColor}` }}>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, color: '#7A6E95', textTransform: 'uppercase', letterSpacing: 0.8, margin: '0 0 6px 0' }}>Total Trades</p>
              <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 24, color: '#F6F3FF', margin: 0 }}>{provider.total_trades || 0}</p>
            </div>
          </div>
        </section>
      )}

      <section style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button
          onClick={upvote}
          style={{
            width: '100%', height: 56,
            background: upvoted ? '#22C97A' : brandColor,
            color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 800,
            fontSize: 15, border: 'none', borderRadius: 16, cursor: upvoted ? 'default' : 'pointer',
          }}
        >
          {upvoted ? '✓ Report Confirmed' : '👍 Confirm This Report'}
        </button>

        <button
          onClick={() => router.push(`/provider/${provider?.id}`)}
          style={{ width: '100%', height: 56, background: '#211540', color: '#F6F3FF', fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 15, border: 'none', borderRadius: 16, cursor: 'pointer' }}
        >
          View Provider Profile
        </button>

        <button
          onClick={() => router.push('/reports')}
          style={{ width: '100%', height: 52, background: 'none', color: '#7A6E95', fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer' }}
        >
          ← Back to all reports
        </button>
      </section>

    </main>
  )
}