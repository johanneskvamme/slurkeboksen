import { sendNotification, subscribeUser, unsubscribeUser } from "@/app/actions/web_push"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface PushNotificationManagerProps {
    gameId: string
    playerId: string
}

export const PushNotificationManager = ({ gameId, playerId }: PushNotificationManagerProps) => {
    const [isSupported, setIsSupported] = useState(false)
    const [subscription, setSubscription] = useState<PushSubscription | null>(
        null
    )
    const [message, setMessage] = useState('')

    useEffect(() => {
        if ('serviceWorker' in navigator && 'PushManager' in window) {
            setIsSupported(true)
            registerServiceWorker()
        }
    }, [])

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

    async function registerServiceWorker() {
        const registration = await navigator.serviceWorker.register('/sw.js', {
            scope: '/',
            updateViaCache: 'none',
        })
        const sub = await registration.pushManager.getSubscription()
        setSubscription(sub)
    }

    async function subscribeToPush() {
        const registration = await navigator.serviceWorker.ready
        const sub = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(
                process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!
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

    async function sendTestNotification() {
        if (subscription) {
            await sendNotification(message, gameId, playerId)
            setMessage('')
        }
    }

    if (!isSupported) {
        return <p className="text-sm text-emerald-600">Push notifications are not supported in this browser.</p>
    }

    return (
        <div className="flex flex-col items-center gap-4">
            {subscription ? (
                <>
                    <p className="text-sm text-emerald-600">You are subscribed to push notifications.</p>
                    <div className="flex w-full flex-col gap-2">
                        <Input
                            type="text"
                            placeholder="Enter notification message"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="w-full"
                        />
                        <div className="flex gap-2">
                            <Button
                                onClick={sendTestNotification}
                                className="flex-1 bg-emerald-800 text-white hover:bg-emerald-900"
                                disabled={!message}
                            >
                                Send Test
                            </Button>
                            <Button
                                onClick={unsubscribeFromPush}
                                variant="outline"
                                className="flex-1 border-red-300 text-red-700 hover:bg-red-50 hover:text-red-800"
                            >
                                Unsubscribe
                            </Button>
                        </div>
                    </div>
                </>
            ) : (
                <>
                    <p className="text-sm text-emerald-600">You are not subscribed to push notifications.</p>
                    <Button
                        onClick={subscribeToPush}
                        className="w-full bg-emerald-800 text-white hover:bg-emerald-900"
                    >
                        Subscribe to Notifications
                    </Button>
                </>
            )}
        </div>
    )
}