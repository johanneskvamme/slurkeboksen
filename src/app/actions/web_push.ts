'use server'

import webpush, { PushSubscription } from 'web-push'
import { createClient } from '@/lib/supabase/server'

webpush.setVapidDetails(
    'https://slurkeboksen-secret.vercel.app',
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!
)

export async function subscribeUser(sub: PushSubscription, gameId: string, playerId: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('push_subscription')
        .upsert({
            game_id: gameId,
            player_id: playerId,
            subscription: JSON.stringify(sub),
            updated_at: new Date().toISOString()
        })

    if (error) {
        console.error('Error saving subscription:', error)
        return { success: false, error: 'Failed to save subscription' }
    }

    return { success: true }
}

export async function unsubscribeUser(gameId: string, playerId: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('push_subscription')
        .delete()
        .match({ game_id: gameId, player_id: playerId })

    if (error) {
        console.error('Error removing subscription:', error)
        return { success: false, error: 'Failed to remove subscription' }
    }

    return { success: true }
}

export async function sendNotification(message: string, gameId: string, playerId: string, title: string = 'Test Notification') {
    const supabase = await createClient()

    const { data: subscription, error } = await supabase
        .from('push_subscription')
        .select('subscription')
        .eq('game_id', gameId)
        .eq('player_id', playerId)
        .single()

    if (error) {
        console.error('Error fetching subscription:', error)
        return { success: false, error: 'Failed to fetch subscription' }
    }

    if (!subscription) {
        return { success: false, error: 'No subscription available for this player' }
    }

    try {
        const pushSubscription = JSON.parse(subscription.subscription as string) as PushSubscription
        await webpush.sendNotification(
            pushSubscription,
            JSON.stringify({
                title,
                body: message,
                icon: '/slurkeboksen_logo_icon.png',
            })
        )
        return { success: true }
    } catch (error) {
        console.error('Error sending push notification:', error)
        return { success: false, error: 'Failed to send notification' }
    }
}

export async function sendDrinkNotification(gameId: string, playerId: string, playerName: string) {
    return sendNotification(
        `${playerName} needs to drink!`,
        gameId,
        playerId,
        'Time to Drink!'
    )
}