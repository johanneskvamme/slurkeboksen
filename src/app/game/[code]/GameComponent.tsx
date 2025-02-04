"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel"
import { Beer } from "lucide-react"
import { startGame, drawPlayer, getGameState, updateGameTime } from "@/app/actions/game"

export default function GameComponent({ initialState }: { initialState: any }) {
  const router = useRouter()
  const [gameState, setGameState] = useState(initialState)
  const [isSpinning, setIsSpinning] = useState(false)
  const carouselRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setInterval(async () => {
      const updatedState = await getGameState(gameState.code)
      setGameState(updatedState)
    }, 1000)

    return () => clearInterval(timer)
  }, [gameState.code])

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (gameState.is_started && gameState.time_until_next_draw > 0) {
      timer = setTimeout(async () => {
        await updateGameTime(gameState.code, gameState.time_until_next_draw - 1)
        router.refresh()
      }, 1000)
    } else if (gameState.is_started && gameState.time_until_next_draw === 0) {
      handleDrawPlayer()
    }
    return () => clearTimeout(timer)
  }, [gameState.is_started, gameState.time_until_next_draw, gameState.code]) // Added gameState.code to dependencies

  const handleStartGame = async () => {
    if (gameState.players.length >= 2) {
      await startGame(gameState.code)
      router.refresh()
    }
  }

  const handleDrawPlayer = async () => {
    setIsSpinning(true)

    // Simulate carousel spinning
    let currentIndex = 0
    const spinInterval = setInterval(() => {
      if (carouselRef.current) {
        carouselRef.current.scrollTo({
          left: currentIndex * 200,
          behavior: "smooth",
        })
      }
      currentIndex = (currentIndex + 1) % gameState.players.length
    }, 100)

    setTimeout(async () => {
      clearInterval(spinInterval)
      await drawPlayer(gameState.code)
      setIsSpinning(false)
      router.refresh()
    }, 2000)
  }

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6 text-center">Drinking Game</h1>
      <div className="text-center mb-4">Game Code: {gameState.code}</div>

      {!gameState.is_started ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            {gameState.players.map((player: string) => (
              <Card key={player}>
                <CardContent className="flex justify-center items-center p-4">
                  <span>{player}</span>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="minTime">Minimum Time (seconds)</Label>
            <Input id="minTime" type="number" value={gameState.min_time} disabled />
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxTime">Maximum Time (seconds)</Label>
            <Input id="maxTime" type="number" value={gameState.max_time} disabled />
          </div>

          <Button onClick={handleStartGame} disabled={gameState.players.length < 2} className="w-full">
            Start Game
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-semibold mb-2">Next draw in:</h2>
            <div className="text-4xl font-bold">{gameState.time_until_next_draw}s</div>
          </div>

          <Carousel className="w-full max-w-xs mx-auto">
            <CarouselContent ref={carouselRef}>
              {gameState.players.map((player: string) => (
                <CarouselItem key={player} className="basis-full">
                  <div className="p-1">
                    <Card>
                      <CardContent className="flex aspect-square items-center justify-center p-6">
                        <span className="text-3xl font-semibold">{player}</span>
                      </CardContent>
                    </Card>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          {gameState.selectedPlayer && !isSpinning && (
            <div className="text-center">
              <h2 className="text-2xl font-semibold mb-2">It's time to drink!</h2>
              <p className="text-xl">
                <Beer className="inline-block mr-2" />
                {gameState.selectedPlayer}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

