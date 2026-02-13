import { getSubscribedUser, subscribeUser, unsubscribeUser } from "@/app/actions/web_push"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { PUBLIC_VAPID_KEY } from "@/lib/vapid"

interface PushNotificationManagerProps {
    gameId: string
    playerId: string
}

export const PushNotificationManager = ({ gameId, playerId }: PushNotificationManagerProps) => {
    const [isSupported, setIsSupported] = useState<boolean>()
    const [subscription, setSubscription] = useState<PushSubscription | null>(null)

    useEffect(() => {
        async function registerServiceWorker() {
            const registration = await navigator.serviceWorker.register('/sw.js', {
                scope: '/',
                updateViaCache: 'none',
            })
            const sub = await registration.pushManager.getSubscription()
            const { subscription: supabaseSub } = await getSubscribedUser(gameId, playerId)

            if (!!sub && !!supabaseSub) setSubscription(sub)
        }

        if ('serviceWorker' in navigator && 'PushManager' in window) {
            setIsSupported(true)
            registerServiceWorker()
        }
    }, [gameId, playerId])

    function urlBase64ToUint8Array(base64String: string) {
        const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
        const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')

        const rawData = window.atob(base64)
        const outputArray = new Uint8Array(rawData.length)

        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i)
        }
        return outputArray
    }

    async function subscribeToPush() {
        const registration = await navigator.serviceWorker.ready
        const sub = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(
                PUBLIC_VAPID_KEY
            ),
        })
        setSubscription(sub)
        const serializedSub = JSON.parse(JSON.stringify(sub))
        await subscribeUser(serializedSub, gameId, playerId)
    }

    async function unsubscribeFromPush() {
        await subscription?.unsubscribe()
        setSubscription(null)
        await unsubscribeUser(gameId, playerId)
    }

    if (isSupported === false) {
        return <p className="text-sm text-primary/80">Push notifications are not supported in this browser.</p>
    }

    return (
        <div className="mt-4 flex flex-col items-center gap-4">
            {subscription ? (
                <>
                    <p className="text-sm text-primary/80">You are subscribed to push notifications</p>
                    <div className="flex w-full flex-col gap-2">
                        <Button
                            onClick={unsubscribeFromPush}
                            variant="outline"
                            className="flex-1 border-accent/40 text-accent hover:bg-accent/10 hover:text-accent"
                        >
                            Unsubscribe
                        </Button>
                    </div>
                </>
            ) : (
                <>
                    <p className="text-sm text-primary/80">Subscribe to push notifications to be reminded of when to drink.</p>
                    <Button
                        onClick={subscribeToPush}
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                        Subscribe to Notifications
                    </Button>
                </>
            )}
        </div>
    )
}