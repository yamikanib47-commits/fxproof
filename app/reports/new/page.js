'use client'
import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase, getWorkspace } from '@/lib/supabase'

const SCAM_TYPES = [
  'Fake signals / results',
  'Payment fraud',
  'Impersonation',
  'Ponzi / pyramid scheme',
  'Phishing link',
  'Blocked after payment',
  'Other',
]

function ReportForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const prefilledProvider = searchParams.get('provider')

  const [workspace, setWorkspace] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [providers, setProviders] = useState([])
  const [providerId, setProviderId] = useState(prefilledProvider || '')
  const [scamType, setScamType] = useState('')
  const [description, setDescription] = useState('')
  const [evidenceUrl, setEvidenceUrl] = useState('')

  useEffect(() => {
    const load = async () => {
      const { workspace: ws } = await getWorkspace(router)
      if (!ws) return
      setWorkspace(ws)

      const { data } = await supabase
        .from('signal_providers')
        .select('id, display_name')
        .order('display_name')

      setProviders(data || [])
      setLoading(false)
    }
    load()
  }, [router])

  const submit = async () => {
    setError('')
    if (!providerId) { setError('Select a provider'); return }
    if (!scamType) { setError('Select a scam type'); return }
    if (!description.trim() || description.length < 20) { setError('Description must be at least 20 characters'); return }

    setSubmitting(true)

    const { error: e } = await supabase
      .from('scam_reports')
      .insert({
        workspace_id: workspace.id,
        provider_id: providerId,
        reason: `${scamType}: ${description.trim()}`,
        evidence_url: evidenceUrl.trim() || null,
        upvotes: 0,
      })

    if (e) { setError(e.message); setSubmitting(false); return }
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

  if (success) {
    return (
      <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px', textAlign: 'center' }}>
        <div style={{ width: 80, height: 80, borderRadius: 24, background: '#E2384A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, color: '#fff', marginBottom: 28 }}>
          ⚠
        </div>
        <h1 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 30, color: '#F6F3FF', letterSpacing: '-1px', margin: '0 0 12px 0' }}>
          Report submitted
        </h1>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: '#7A6E95', lineHeight: 1.6, maxWidth: 280, margin: '0 0 40px 0' }}>
          Thank you for helping protect the community. Your report is now under review.
        </p>
        <button
          onClick={() => router.push('/reports')}
          style={{ width: '100%', maxWidth: 320, height: 60, background: brandColor, color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 16, border: 'none', borderRadius: 16, cursor: 'pointer', marginBottom: 12 }}
        >
          View all reports
        </button>
        <button
          onClick={() => router.push('/dashboard')}
          style={{ width: '100%', maxWidth: 320, height: 52, background: '#211540', color: '#7A6E95', fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 15, border: 'none', borderRadius: 16, cursor: 'pointer' }}
        >
          Back to dashboard
        </button>
      </main>
    )
  }

  const labelStyle = {
    fontFamily: 'Inter, sans-serif', fontSize: 13,
    color: 'rgba(246,243,255,0.5)', marginBottom: 8, marginLeft: 4, display: 'block',
  }

  const inputStyle = {
    width: '100%', height: 56, background: '#211540', border: 'none',
    borderRadius: 14, padding: '0 16px', fontFamily: 'Inter, sans-serif',
    fontSize: 15, color: '#F6F3FF', outline: 'none', display: 'block', marginBottom: 16,
  }

  return (
    <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '52px 20px 20px' }}>
        <button
          onClick={() => router.back()}
          style={{ width: 40, height: 40, borderRadius: 12, background: '#211540', border: 'none', color: '#F6F3FF', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
        >
          ←
        </button>
        <h1 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 22, color: '#F6F3FF', margin: 0 }}>
          File a Report
        </h1>
      </div>

      <div style={{ padding: '0 20px', flex: 1 }}>
        <h2 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 26, color: '#F6F3FF', letterSpacing: '-0.5px', margin: '0 0 8px 0' }}>
          Report details
        </h2>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#7A6E95', margin: '0 0 28px 0', lineHeight: 1.6 }}>
          Provide as much detail as possible to help protect the community.
        </p>

        <span style={labelStyle}>Signal provider</span>
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <select
            value={providerId}
            onChange={e => setProviderId(e.target.value)}
            style={{ ...inputStyle, marginBottom: 0, appearance: 'none', cursor: 'pointer' }}
          >
            <option value="">Select a provider</option>
            {providers.map(p => (
              <option key={p.id} value={p.id}>{p.display_name}</option>
            ))}
          </select>
          <span style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', color: '#7A6E95', pointerEvents: 'none' }}>↕</span>
        </div>

        <span style={labelStyle}>Scam type</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {SCAM_TYPES.map(t => (
            <button
              key={t}
              onClick={() => setScamType(t)}
              style={{
                padding: '8px 14px', borderRadius: 20, border: 'none',
                background: scamType === t ? '#E2384A' : '#211540',
                color: scamType === t ? '#fff' : '#7A6E95',
                fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 12,
                cursor: 'pointer',
              }}
            >
              {t}
            </button>
          ))}
        </div>

        <span style={labelStyle}>Detailed description</span>
        <textarea
          placeholder="Explain what happened in detail…"
          value={description}
          onChange={e => setDescription(e.target.value)}
          style={{ ...inputStyle, height: 130, padding: '14px 16px', resize: 'none', lineHeight: 1.6 }}
        />

        <span style={labelStyle}>Evidence link (optional)</span>
        <div style={{ position: 'relative', marginBottom: 24 }}>
          <input
            type="url"
            placeholder="Screenshot, MyFXBook or social media link"
            value={evidenceUrl}
            onChange={e => setEvidenceUrl(e.target.value)}
            style={{ ...inputStyle, marginBottom: 0, paddingRight: 40 }}
          />
          <span style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: '#7A6E95' }}>🔗</span>
        </div>

        {error && (
          <p style={{ color: '#E2384A', fontFamily: 'Inter, sans-serif', fontSize: 13, marginBottom: 16 }}>{error}</p>
        )}

        <button
          onClick={submit}
          disabled={submitting}
          style={{ width: '100%', height: 60, background: submitting ? '#2D1F5E' : '#E2384A', color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 17, border: 'none', borderRadius: 16, cursor: submitting ? 'not-allowed' : 'pointer', marginBottom: 12 }}
        >
          {submitting ? 'Submitting…' : 'Submit Report'}
        </button>

        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', textAlign: 'center', marginBottom: 40 }}>
          By submitting you agree to our Terms of Service.
        </p>
      </div>
    </main>
  )
}

export default function NewReport() {
  return (
    <Suspense fallback={
      <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontFamily: 'Inter, sans-serif', color: '#7A6E95', fontSize: 14 }}>Loading…</p>
      </main>
    }>
      <ReportForm />
    </Suspense>
  )
}