'use server'

import webpush, { PushSubscription } from 'web-push'
import { createClient } from '@/lib/supabase/server'
import { PUBLIC_VAPID_KEY } from '@/lib/vapid'

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? PUBLIC_VAPID_KEY
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY
let vapidIsConfigured = false

function configureVapidDetails() {
    if (vapidIsConfigured) {
        return true
    }

    if (!vapidPrivateKey) {
        return false
    }

    webpush.setVapidDetails(
        'https://slurkeboksen-secret.vercel.app',
        vapidPublicKey,
        vapidPrivateKey
    )
    vapidIsConfigured = true
    return true
}

export async function getSubscribedUser(gameId: string, playerId: string) {
    const supabase = await createClient()

    const { data: subscription, error } = await supabase
        .from('push_subscription')
        .select('subscription')
        .eq('game_id', gameId)
        .eq('player_id', playerId)
        .single()

    if (error) {
        console.error('Error getting subscription:', error)
        return { success: false, error: 'Failed to get subscription' }
    }

    return { success: true, subscription: subscription }
}

export async function subscribeUser(sub: PushSubscription, gameId: string, playerId: string) {
    const supabase = await createClient()

    console.log("subscribing", gameId, playerId);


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
    if (!configureVapidDetails()) {
        return {
            success: false,
            error: 'VAPID_PRIVATE_KEY is not configured on the server'
        }
    }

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
        drinkMessages[Math.floor(Math.random() * drinkMessages.length)]
    )
}

const drinkMessages = [
    "Bottoms up!",
    "Sip it like it’s your ex’s dignity!",
    "Drink like your crush just texted ‘u up?’",
    "That mouth better work harder than your liver!",
    "Take a shot—Jesus died for your sins, don’t waste it!",
    "You miss 100% of the drinks you don’t chug.",
    "Hydration? Never heard of her. DRINK!",
    "Guzzle it like it’s Friday night and you're feeling risky!",
    "This one’s for every regret you’re about to make!",
    "Put it in your mouth and swallow—no excuses!",
    "Lick it, slam it, suck it—then act like a lady.",
    "Drink until your standards match your Tinder matches!",
    "Your liver called—it said ‘YOLO.’",
    "Time to tongue-punch that cuphole!",
    "Slurp it like it owes you money!"
];
