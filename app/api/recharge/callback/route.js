import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Use service role key so we can bypass RLS for server-side updates
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

export async function POST(request) {
  try {
    const body = await request.json()
    console.log('Lipila callback received:', JSON.stringify(body))

    const { referenceId, status } = body

    if (!referenceId) {
      return NextResponse.json({ error: 'No referenceId' }, { status: 400 })
    }

    // Find the pending payment
    const { data: payment, error: pe } = await supabase
      .from('bundle_payments')
      .select('*')
      .eq('reference_id', referenceId)
      .single()

    if (pe || !payment) {
      console.log('Payment not found for referenceId:', referenceId)
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    if (status === 'Successful') {
      // Calculate expiry date based on plan
      const now = new Date()
      const days = payment.plan === 'daily' ? 1 : payment.plan === 'weekly' ? 7 : 30
      now.setDate(now.getDate() + days)

      // Activate the plan on the workspace
      await supabase
        .from('workspaces')
        .update({
          plan: payment.plan,
          plan_expires_at: now.toISOString(),
        })
        .eq('id', payment.workspace_id)

      // Mark payment as successful
      await supabase
        .from('bundle_payments')
        .update({ status: 'successful' })
        .eq('reference_id', referenceId)

      console.log('Plan activated:', payment.plan, 'for workspace:', payment.workspace_id)
    } else {
      // Mark payment as failed
      await supabase
        .from('bundle_payments')
        .update({ status: 'failed' })
        .eq('reference_id', referenceId)

      console.log('Payment failed for referenceId:', referenceId, 'status:', status)
    }

    return NextResponse.json({ received: true })
  } catch (e) {
    console.error('Callback error:', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}