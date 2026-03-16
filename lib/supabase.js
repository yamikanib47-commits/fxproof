import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

export async function getWorkspace(router) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    router.push('/onboarding')
    return {}
  }

  const rawPhone = user.phone || user.user_metadata?.phone
  const phone = rawPhone ? rawPhone.replace('+', '') : null

  if (!phone) {
    router.push('/onboarding')
    return {}
  }

  const { data: profile } = await supabase
    .from('users')
    .select('id, workspace_id, display_name, trader_type, email, location, bio')
    .eq('phone_number', phone)
    .single()

  if (!profile?.workspace_id) {
    router.push('/setup')
    return {}
  }

  const { data: workspace } = await supabase
    .from('workspaces')
    .select('id, display_name, plan, plan_expires_at, brand_color')
    .eq('id', profile.workspace_id)
    .single()

  return { user, profile, workspace }
}

export function isPlanActive(workspace) {
  if (!workspace) return false
  if (workspace.plan === 'free') return false
  if (!workspace.plan_expires_at) return true
  return new Date(workspace.plan_expires_at) > new Date()
}