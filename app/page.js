'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Splash() {
  const router = useRouter()

  useEffect(() => {
    const check = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const rawPhone = user.phone || user.user_metadata?.phone
      const phone = rawPhone ? rawPhone.replace('+', '') : null
      if (!phone) return

      const { data: profile } = await supabase
        .from('users')
        .select('workspace_id')
        .eq('phone_number', phone)
        .single()

      if (!profile?.workspace_id) {
        router.push('/setup')
      } else {
        router.push('/dashboard')
      }
    }
    check()
  }, [router])

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#18102B',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '56px 28px',
      }}
    >
      <div />

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
        <h1
          style={{
            fontFamily: 'Montserrat, sans-serif',
            fontWeight: 900,
            fontSize: 52,
            color: '#F6F3FF',
            letterSpacing: '-2px',
            lineHeight: 1,
            margin: 0,
          }}
        >
          <span style={{ color: '#6B34F8' }}>FX</span>Proof
        </h1>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            color: '#7A6E95',
            lineHeight: 1.6,
            maxWidth: 190,
            margin: 0,
          }}
        >
          The layer of truth for African Forex
        </p>
      </div>

      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
        <button
          onClick={() => router.push('/login')}
          style={{
            width: '100%',
            height: 64,
            background: '#6B34F8',
            color: '#F6F3FF',
            fontFamily: 'Montserrat, sans-serif',
            fontWeight: 800,
            fontSize: 17,
            border: 'none',
            borderRadius: 16,
            cursor: 'pointer',
          }}
        >
          Get started
        </button>
        <span
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 11,
            color: '#7A6E95',
            letterSpacing: 2,
            textTransform: 'uppercase',
          }}
        >
          v1.0
        </span>
      </div>
    </main>
  )
}