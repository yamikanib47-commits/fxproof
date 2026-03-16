'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, getWorkspace } from '@/lib/supabase'
import { BottomNav } from '@/app/dashboard/page'

const BUNDLES = [
  { key: 'daily', label: 'Daily Bundle', price: 5, duration: '24 hours', features: ['Full leaderboard stats', 'Contact providers', 'Post reviews'] },
  { key: 'weekly', label: 'Weekly Bundle', price: 20, duration: '7 days', features: ['Full leaderboard stats', 'Contact providers', 'Post reviews', 'Scam report details'], popular: true },
  { key: 'monthly', label: 'Monthly Bundle', price: 60, duration: '30 days', features: ['Everything in weekly', 'Priority support', 'Early access to features'] },
]

const NETWORKS = [
  { key: 'airtel', label: 'Airtel Money', color: '#E2384A', prefix: '097' },
  { key: 'mtn', label: 'MTN MoMo', color: '#F0E100', textColor: '#18102B', prefix: '096' },
  { key: 'zamtel', label: 'Zamtel Kwacha', color: '#22C97A', prefix: '095' },
]

export default function Recharge() {
  const router = useRouter()
  const [workspace, setWorkspace] = useState(null)
  const [loading, setLoading] = useState(true)
  const [step, setStep] = useState('select')
  const [selectedBundle, setSelectedBundle] = useState(null)
  const [selectedNetwork, setSelectedNetwork] = useState(null)
  const [phone, setPhone] = useState('')
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [txRef, setTxRef] = useState('')
  const [expiryDate, setExpiryDate] = useState('')

  useEffect(() => {
    const load = async () => {
      const { workspace: ws } = await getWorkspace(router)
      if (!ws) return
      setWorkspace(ws)
      const { data: { user } } = await supabase.auth.getUser()
      if (user?.phone) setPhone(user.phone.replace('+', ''))
      setLoading(false)
    }
    load()
  }, [router])

  const handleCheckout = async () => {
    setError('')
    if (!phone || phone.length < 10) { setError('Enter a valid phone number'); return }
    if (!selectedNetwork) { setError('Select a payment network'); return }
    setProcessing(true)

    const referenceId = `FXP-${Date.now()}`
    const accountNumber = phone.startsWith('260') ? phone : '260' + phone.replace(/^0/, '')

    try {
      const res = await fetch('/api/recharge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: selectedBundle.price,
          accountNumber,
          plan: selectedBundle.key,
          referenceId,
          workspaceId: workspace.id,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Payment failed. Try again.')
        setProcessing(false)
        return
      }

      // Calculate expiry label for success screen
      const now = new Date()
      const days = selectedBundle.key === 'daily' ? 1 : selectedBundle.key === 'weekly' ? 7 : 30
      now.setDate(now.getDate() + days)
      const expiryLabel = now.toLocaleDateString('en-ZM', { day: 'numeric', month: 'short', year: 'numeric' })

      setTxRef(referenceId)
      setExpiryDate(expiryLabel)
      setProcessing(false)
      setStep('success')
    } catch (e) {
      setError('Something went wrong. Try again.')
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontFamily: 'Inter, sans-serif', color: '#7A6E95', fontSize: 14 }}>Loading…</p>
      </main>
    )
  }

  const brandColor = workspace?.brand_color || '#6B34F8'

  if (step === 'success') {
    return (
      <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px', textAlign: 'center' }}>
        <div style={{ width: 90, height: 90, borderRadius: '50%', background: '#22C97A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, color: '#fff', marginBottom: 28 }}>
          ✓
        </div>
        <h1 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 34, color: '#F6F3FF', letterSpacing: '-1px', margin: '0 0 12px 0' }}>
          Payment Initiated!
        </h1>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 15, color: '#7A6E95', lineHeight: 1.6, maxWidth: 280, margin: '0 0 32px 0' }}>
          A payment prompt was sent to your phone. Enter your PIN to confirm and your {selectedBundle?.label} will activate instantly.
        </p>

        <div style={{ width: '100%', maxWidth: 360, background: '#211540', borderRadius: 20, padding: '20px', marginBottom: 32, textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: brandColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
              ⭐
            </div>
            <div>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: brandColor, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 4px 0', fontWeight: 700 }}>
                Pending activation
              </p>
              <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 18, color: '#F6F3FF', margin: 0 }}>
                {selectedBundle?.label}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#F0E100' }} />
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#7A6E95', margin: 0 }}>
                  Activates after PIN confirmation
                </p>
              </div>
            </div>
          </div>

          {[
            { label: 'Transaction ID', val: txRef },
            { label: 'Amount', val: `K${selectedBundle?.price}.00` },
            { label: 'Network', val: selectedNetwork?.label },
            { label: 'Expires', val: expiryDate },
          ].map(r => (
            <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#7A6E95' }}>{r.label}</span>
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#F6F3FF', fontWeight: 600 }}>{r.val}</span>
            </div>
          ))}
        </div>

        <button
          onClick={() => router.push('/dashboard')}
          style={{ width: '100%', maxWidth: 360, height: 60, background: brandColor, color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 17, border: 'none', borderRadius: 16, cursor: 'pointer', marginBottom: 12 }}
        >
          Go to dashboard
        </button>
        <button
          onClick={() => router.push('/settings')}
          style={{ width: '100%', maxWidth: 360, height: 52, background: 'none', color: '#7A6E95', fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer' }}
        >
          Check plan status in settings
        </button>
      </main>
    )
  }

  if (step === 'checkout') {
    return (
      <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', flexDirection: 'column', padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '52px 0 24px' }}>
          <button onClick={() => setStep('select')} style={{ background: 'none', border: 'none', color: '#F6F3FF', fontSize: 24, cursor: 'pointer' }}>←</button>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 2px 0' }}>Secure Checkout</p>
            <h1 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 18, color: '#F6F3FF', margin: 0 }}>Lipila</h1>
          </div>
          <div style={{ width: 32 }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 36 }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: brandColor + '25', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, marginBottom: 16 }}>💳</div>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#7A6E95', margin: '0 0 6px 0' }}>Total amount to pay</p>
          <h2 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 48, color: '#F6F3FF', letterSpacing: '-2px', margin: 0 }}>
            K{selectedBundle?.price}.00
          </h2>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: brandColor, margin: '6px 0 0 0' }}>
            {selectedBundle?.label} · {selectedBundle?.duration}
          </p>
        </div>

        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'rgba(246,243,255,0.5)', marginBottom: 10, marginLeft: 4 }}>Payment network</p>
        <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          {NETWORKS.map(n => (
            <button
              key={n.key}
              onClick={() => setSelectedNetwork(n)}
              style={{ flex: 1, height: 56, borderRadius: 14, border: 'none', background: selectedNetwork?.key === n.key ? n.color : '#211540', color: selectedNetwork?.key === n.key ? (n.textColor || '#fff') : '#7A6E95', fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
            >
              {n.label}
            </button>
          ))}
        </div>

        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'rgba(246,243,255,0.5)', marginBottom: 10, marginLeft: 4 }}>Phone number</p>
        <div style={{ background: '#211540', borderRadius: 16, height: 60, display: 'flex', alignItems: 'center', padding: '0 16px', gap: 12, marginBottom: 8 }}>
          <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 15, color: '#F6F3FF' }}>+260</span>
          <div style={{ width: 1, height: 24, background: 'rgba(122,110,149,0.3)' }} />
          <input
            type="tel"
            placeholder="97 123 4567"
            value={phone.startsWith('260') ? phone.slice(3) : phone}
            onChange={e => setPhone('260' + e.target.value.replace(/\D/g, ''))}
            style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontFamily: 'Inter, sans-serif', fontSize: 16, color: '#F6F3FF' }}
          />
        </div>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', marginBottom: 28, marginLeft: 4 }}>
          A payment prompt will be sent to this number.
        </p>

        {error && <p style={{ color: '#E2384A', fontFamily: 'Inter, sans-serif', fontSize: 13, marginBottom: 16 }}>{error}</p>}

        <button
          onClick={handleCheckout}
          disabled={processing}
          style={{ width: '100%', height: 64, background: processing ? '#2D1F5E' : '#F0E100', color: '#18102B', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 17, border: 'none', borderRadius: 16, cursor: processing ? 'not-allowed' : 'pointer', marginBottom: 24 }}
        >
          {processing ? 'Processing…' : 'Confirm Payment'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <span style={{ color: '#22C97A', fontSize: 14 }}>🔒</span>
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', textTransform: 'uppercase', letterSpacing: 1 }}>PCI Compliant · End-to-end encrypted</span>
        </div>
      </main>
    )
  }

  return (
    <main style={{ minHeight: '100vh', background: '#18102B', display: 'flex', flexDirection: 'column', paddingBottom: 100 }}>
      <header style={{ padding: '52px 24px 16px', display: 'flex', alignItems: 'center', gap: 16 }}>
        <button onClick={() => router.back()} style={{ width: 40, height: 40, borderRadius: 12, background: '#211540', border: 'none', color: '#F6F3FF', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>←</button>
        <h1 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 22, color: '#F6F3FF', margin: 0, letterSpacing: '-0.5px' }}>Recharge</h1>
      </header>

      <div style={{ padding: '0 24px' }}>
        <div style={{ background: '#211540', borderRadius: 18, padding: '16px 18px', marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 4px 0' }}>Current plan</p>
            <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 16, color: '#F6F3FF', margin: 0, textTransform: 'capitalize' }}>{workspace?.plan || 'Free'}</p>
          </div>
          <div style={{ background: workspace?.plan === 'free' ? 'rgba(122,110,149,0.2)' : '#22C97A25', color: workspace?.plan === 'free' ? '#7A6E95' : '#22C97A', fontFamily: 'Inter, sans-serif', fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 20, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {workspace?.plan === 'free' ? 'Inactive' : 'Active'}
          </div>
        </div>

        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', textTransform: 'uppercase', letterSpacing: 1.5, margin: '0 0 14px 0', fontWeight: 600 }}>Select a bundle</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28 }}>
          {BUNDLES.map(b => (
            <div
              key={b.key}
              onClick={() => setSelectedBundle(b)}
              style={{ background: selectedBundle?.key === b.key ? brandColor : '#211540', borderRadius: 18, padding: '18px', cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
            >
              {b.popular && (
                <div style={{ position: 'absolute', top: 14, right: 14, background: '#F0E100', color: '#18102B', fontFamily: 'Inter, sans-serif', fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 20, textTransform: 'uppercase', letterSpacing: 0.5 }}>Popular</div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 18, color: '#F6F3FF', margin: '0 0 4px 0' }}>{b.label}</p>
                  <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: selectedBundle?.key === b.key ? 'rgba(246,243,255,0.7)' : '#7A6E95', margin: 0 }}>{b.duration}</p>
                </div>
                <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 28, color: '#F6F3FF', margin: 0, letterSpacing: '-1px' }}>K{b.price}</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {b.features.map(f => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 16, height: 16, borderRadius: '50%', background: selectedBundle?.key === b.key ? 'rgba(246,243,255,0.2)' : 'rgba(107,52,248,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#F6F3FF', flexShrink: 0 }}>✓</div>
                    <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: selectedBundle?.key === b.key ? 'rgba(246,243,255,0.85)' : '#7A6E95', margin: 0 }}>{f}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', textTransform: 'uppercase', letterSpacing: 1.5, margin: '0 0 14px 0', fontWeight: 600 }}>Pay via</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
          {NETWORKS.map(n => (
            <div key={n.key} style={{ background: '#211540', borderRadius: 16, padding: '16px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: n.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 11, color: n.textColor || '#fff', flexShrink: 0 }}>
                  {n.key === 'airtel' ? 'AIR' : n.key === 'mtn' ? 'MTN' : 'ZAM'}
                </div>
                <div>
                  <p style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 15, color: '#F6F3FF', margin: '0 0 2px 0' }}>{n.label}</p>
                  <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', margin: 0 }}>Instant deposit</p>
                </div>
              </div>
              <span style={{ color: '#7A6E95', fontSize: 20 }}>›</span>
            </div>
          ))}
        </div>

        {error && <p style={{ color: '#E2384A', fontFamily: 'Inter, sans-serif', fontSize: 13, marginBottom: 16, textAlign: 'center' }}>{error}</p>}

        <button
          onClick={() => { if (!selectedBundle) { setError('Select a bundle first'); return } setError(''); setStep('checkout') }}
          style={{ width: '100%', height: 64, background: brandColor, color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 17, border: 'none', borderRadius: 16, cursor: 'pointer', marginBottom: 12 }}
        >
          Continue
        </button>

        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#7A6E95', textAlign: 'center', marginBottom: 8 }}>
          🔒 Secure payment via Lipila · PCI Compliant
        </p>
      </div>

      <BottomNav active="settings" brandColor={brandColor} router={router} />
    </main>
  )
}