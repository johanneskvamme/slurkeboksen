'use server'

import { createClient } from '@/lib/supabase/server'
import { sendDrinkNotification } from './web_push'

export async function handleDrinkNotification(gameId: string, playerId: string) {
    const supabase = await createClient()

    // Get the player's name
    const { data: player } = await supabase
        .from('player')
        .select('name')
        .eq('id', playerId)
        .single()

    if (!player) {
        console.error('Player not found:', playerId)
        return { success: false, error: 'Player not found' }
    }

    // Send the drink notification
    return sendDrinkNotification(gameId, playerId, player.name)
} 