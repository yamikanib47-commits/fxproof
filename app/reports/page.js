'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, getWorkspace, isPlanActive } from '@/lib/supabase'
import { BottomNav } from '@/app/dashboard/page'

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

const TABS = ['All Reports', 'Confirmed', 'Under Review']

export default function Reports() {
  const router = useRouter()
  const [workspace, setWorkspace] = useState(null)
  const [loading, setLoading] = useState(true)
  const [reports, setReports] = useState([])
  const [tab, setTab] = useState('All Reports')
  const [planActive, setPlanActive] = useState(false)

  useEffect(() => {
    const load = async () => {
      const { workspace: ws } = await getWorkspace(router)
      if (!ws) return
      setWorkspace(ws)
      setPlanActive(isPlanActive(ws))

      const { data } = await supabase
        .from('scam_reports')
        .select('*, signal_providers(display_name)')
        .order('created_at', { ascending: false })

      setReports(data || [])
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

  const filtered = reports.filter(r => {
    if (tab === 'Confirmed') return r.upvotes >= 3
    if (tab === 'Under Review') return r.upvotes < 3
    return true
  })

  return (
    <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', flexDirection: 'column', paddingBottom: 100 }}>

      <header style={{ position: 'sticky', top: 0, zIndex: 10, background: '#18102B', padding: '52px 24px 0', borderBottom: '1px solid rgba(107,52,248,0.15)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>🛡</span>
            <h1 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 22, color: '#F6F3FF', margin: 0, letterSpacing: '-0.5px' }}>
              Scam Reports
            </h1>
          </div>
          <button
            onClick={() => router.push('/reports/new')}
            style={{ width: 40, height: 40, borderRadius: 12, background: '#E2384A', border: 'none', color: '#fff', fontSize: 22, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}
          >
            +
          </button>
        </div>

        <div style={{ display: 'flex', gap: 24 }}>
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 13,
                color: tab === t ? brandColor : '#7A6E95',
                paddingBottom: 12,
                borderBottom: tab === t ? `2px solid ${brandColor}` : '2px solid transparent',
                marginBottom: -1,
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      <div style={{ padding: '16px 16px 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#7A6E95', margin: '0 0 16px 0' }}>
              No reports yet. Be the first to report a scammer.
            </p>
            <button
              onClick={() => router.push('/reports/new')}
              style={{ background: '#E2384A', color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 14, padding: '12px 24px', borderRadius: 14, border: 'none', cursor: 'pointer' }}
            >
              File a report
            </button>
          </div>
        ) : (
          filtered.map(r => (
            <div
              key={r.id}
              style={{ background: '#211540', borderRadius: 18, overflow: 'hidden', cursor: 'pointer' }}
              onClick={() => planActive ? router.push(`/reports/${r.id}`) : router.push('/recharge')}
            >
              <div style={{ background: r.upvotes >= 3 ? '#E2384A' : '#2D1F5E', padding: '8px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: 1.5 }}>
                  {r.upvotes >= 3 ? '⚠ Confirmed' : '🔍 Under Review'}
                </span>
                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: 'rgba(246,243,255,0.5)' }}>
                  {relativeTime(r.created_at)}
                </span>
              </div>

              <div style={{ padding: '14px 16px' }}>
                <h3 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 16, color: '#F6F3FF', margin: '0 0 6px 0' }}>
                  {r.signal_providers?.display_name || 'Unknown Provider'}
                </h3>
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#7A6E95', margin: '0 0 14px 0', lineHeight: 1.5 }}>
                  {planActive ? r.reason : r.reason?.slice(0, 80) + '… '}
                  {!planActive && <span style={{ color: brandColor, fontWeight: 600 }}>Unlock with bundle →</span>}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 12 }}>
                  <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#7A6E95' }}>
                    👍 {r.upvotes} upvotes
                  </span>
                  <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: brandColor, fontWeight: 600 }}>
                    {planActive ? 'View details →' : 'Buy bundle →'}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <BottomNav active="reports" brandColor={brandColor} router={router} />
    </main>
  )
}