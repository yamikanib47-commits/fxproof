'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const formatPhone = (raw) => {
  const digits = raw.replace(/\D/g, '')
  if (digits.startsWith('0')) return '+260' + digits.slice(1)
  if (digits.startsWith('260')) return '+' + digits
  return '+260' + digits
}

export default function Onboarding() {
  const router = useRouter()
  const [step, setStep] = useState('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const sendOtp = async () => {
    setError('')
    const formatted = formatPhone(phone)
    if (formatted.length < 12) { setError('Enter a valid Zambian number'); return }
    setLoading(true)
    const { error: e } = await supabase.auth.signInWithOtp({ phone: formatted })
    setLoading(false)
    if (e) { setError(e.message); return }
    setStep('otp')
  }

  const verifyOtp = async () => {
    setError('')
    if (otp.length < 6) { setError('Enter the 6-digit code'); return }
    setLoading(true)
    const { error: e } = await supabase.auth.verifyOtp({
      phone: formatPhone(phone),
      token: otp,
      type: 'sms',
    })
    setLoading(false)
    if (e) { setError(e.message); return }

    const { data: profile } = await supabase
      .from('users')
      .select('workspace_id')
      .eq('phone_number', formatPhone(phone))
      .single()

    if (profile?.workspace_id) {
      router.push('/dashboard')
    } else {
      router.push('/setup')
    }
  }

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
        onClick={() => step === 'otp' ? setStep('phone') : router.push('/login')}
        style={{
          background: 'none',
          border: 'none',
          color: '#F6F3FF',
          fontSize: 24,
          cursor: 'pointer',
          textAlign: 'left',
          padding: '60px 0 0 0',
          marginBottom: 48,
          width: 'fit-content',
        }}
      >
        ←
      </button>

      {/* Phone step */}
      {step === 'phone' && (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <h1
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontWeight: 900,
              fontSize: 42,
              color: '#F6F3FF',
              letterSpacing: '-1.5px',
              lineHeight: 1.05,
              margin: '0 0 16px 0',
            }}
          >
            What&apos;s your<br />number?
          </h1>

          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 16,
              color: '#7A6E95',
              lineHeight: 1.6,
              margin: '0 0 40px 0',
            }}
          >
            We&apos;ll send a one-time code to verify it&apos;s you.
          </p>

          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 13,
              color: 'rgba(246,243,255,0.5)',
              marginBottom: 10,
              marginLeft: 4,
            }}
          >
            Phone number
          </span>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: '#211540',
              borderRadius: 16,
              height: 64,
              padding: '0 16px',
              gap: 12,
              marginBottom: 20,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                paddingRight: 12,
                borderRight: '1px solid rgba(122,110,149,0.2)',
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 16,
                  background: '#198A44',
                  borderRadius: 3,
                  position: 'relative',
                  overflow: 'hidden',
                  flexShrink: 0,
                }}
              >
                <div style={{ position: 'absolute', right: 0, bottom: 0, width: '33%', height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ flex: 1, background: '#DE2010' }} />
                  <div style={{ flex: 1, background: '#1a1a1a' }} />
                  <div style={{ flex: 1, background: '#EF7C00' }} />
                </div>
              </div>
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: 15,
                  color: '#F6F3FF',
                }}
              >
                +260
              </span>
            </div>

            <input
              type="tel"
              placeholder="97 123 4567"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendOtp()}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                fontFamily: 'Inter, sans-serif',
                fontSize: 16,
                color: '#F6F3FF',
              }}
            />
          </div>

          {error && (
            <p style={{ color: '#E2384A', fontFamily: 'Inter, sans-serif', fontSize: 13, marginBottom: 16 }}>
              {error}
            </p>
          )}

          <button
            onClick={sendOtp}
            disabled={loading}
            style={{
              width: '100%',
              height: 64,
              background: loading ? '#2D1F5E' : '#6B34F8',
              color: '#F6F3FF',
              fontFamily: 'Montserrat, sans-serif',
              fontWeight: 800,
              fontSize: 17,
              border: 'none',
              borderRadius: 16,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Sending…' : 'Send OTP'}
          </button>

          <p
            style={{
              marginTop: 'auto',
              paddingTop: 40,
              paddingBottom: 40,
              textAlign: 'center',
              fontFamily: 'Inter, sans-serif',
              fontSize: 13,
              color: '#7A6E95',
              lineHeight: 1.7,
            }}
          >
            By continuing, you agree to our{' '}
            <span style={{ color: '#6B34F8', cursor: 'pointer' }}>Terms</span>
            {' '}and{' '}
            <span style={{ color: '#6B34F8', cursor: 'pointer' }}>Privacy Policy</span>
          </p>
        </div>
      )}

      {/* OTP step */}
      {step === 'otp' && (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <h1
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontWeight: 900,
              fontSize: 42,
              color: '#F6F3FF',
              letterSpacing: '-1.5px',
              lineHeight: 1.05,
              margin: '0 0 16px 0',
            }}
          >
            Enter the<br />code
          </h1>

          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 16,
              color: '#7A6E95',
              lineHeight: 1.6,
              margin: '0 0 40px 0',
            }}
          >
            Sent to +260 {phone}
          </p>

          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 13,
              color: 'rgba(246,243,255,0.5)',
              marginBottom: 10,
              marginLeft: 4,
            }}
          >
            6-digit code
          </span>

          <input
            type="number"
            inputMode="numeric"
            placeholder="000000"
            value={otp}
            onChange={e => setOtp(e.target.value.slice(0, 6))}
            onKeyDown={e => e.key === 'Enter' && verifyOtp()}
            style={{
              width: '100%',
              height: 64,
              background: '#211540',
              border: 'none',
              borderRadius: 16,
              padding: '0 20px',
              marginBottom: 20,
              fontFamily: 'Montserrat, sans-serif',
              fontWeight: 800,
              fontSize: 26,
              color: '#F6F3FF',
              letterSpacing: 6,
              outline: 'none',
            }}
          />

          {error && (
            <p style={{ color: '#E2384A', fontFamily: 'Inter, sans-serif', fontSize: 13, marginBottom: 16 }}>
              {error}
            </p>
          )}

          <button
            onClick={verifyOtp}
            disabled={loading}
            style={{
              width: '100%',
              height: 64,
              background: loading ? '#2D1F5E' : '#6B34F8',
              color: '#F6F3FF',
              fontFamily: 'Montserrat, sans-serif',
              fontWeight: 800,
              fontSize: 17,
              border: 'none',
              borderRadius: 16,
              cursor: loading ? 'not-allowed' : 'pointer',
              marginBottom: 16,
            }}
          >
            {loading ? 'Verifying…' : 'Verify & continue'}
          </button>

          <button
            onClick={sendOtp}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
              fontSize: 14,
              color: '#7A6E95',
              textAlign: 'center',
            }}
          >
            Didn&apos;t get it? Resend code
          </button>

          <p
            style={{
              marginTop: 'auto',
              paddingTop: 40,
              paddingBottom: 40,
              textAlign: 'center',
              fontFamily: 'Inter, sans-serif',
              fontSize: 13,
              color: '#7A6E95',
              lineHeight: 1.7,
            }}
          >
            By continuing, you agree to our{' '}
            <span style={{ color: '#6B34F8', cursor: 'pointer' }}>Terms</span>
            {' '}and{' '}
            <span style={{ color: '#6B34F8', cursor: 'pointer' }}>Privacy Policy</span>
          </p>
        </div>
      )}
    </main>
  )
}