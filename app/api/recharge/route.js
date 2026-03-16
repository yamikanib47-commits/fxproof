import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

export async function POST(request) {
  try {
    const { amount, accountNumber, plan, referenceId, workspaceId } = await request.json()

    if (!amount || !accountNumber || !plan || !referenceId || !workspaceId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (!process.env.LIPILA_API_KEY) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 500 })
    }

    // Store pending payment before calling Lipila
    await supabase
      .from('bundle_payments')
      .insert({
        workspace_id: workspaceId,
        reference_id: referenceId,
        plan,
        amount,
        status: 'pending',
      })

    // Get the callback URL — use Vercel URL in production, ngrok in dev
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const callbackUrl = `${baseUrl}/api/recharge/callback`

    const res = await fetch('https://api.lipila.dev/api/v1/collections/mobile-money', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'Content-Type': 'application/json',
        'x-api-key': process.env.LIPILA_API_KEY,
        'callbackUrl': callbackUrl,
      },
      body: JSON.stringify({
        referenceId,
        amount,
        narration: `FXProof ${plan}`,
        accountNumber,
        currency: 'ZMW',
      }),
    })

    const text = await res.text()
    console.log('Lipila raw response:', text)
    console.log('Lipila status:', res.status)

    if (!text) {
      return NextResponse.json({ error: 'Empty response from Lipila' }, { status: 500 })
    }

    let data
    try {
      data = JSON.parse(text)
    } catch {
      return NextResponse.json({ error: `Lipila returned: ${text}` }, { status: 500 })
    }

    return NextResponse.json(data, { status: res.status })
  } catch (e) {
    console.error('Recharge error:', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}