import { useCallback, useEffect, useState } from "react"
// @ts-expect-error -- No types found
import ChessWebAPI from "chess-web-api"
import { chessUsername } from "@/constants"

const chessAPI = new ChessWebAPI()

export type ChessRatings = { bullet: number; blitz: number; rapid: number }

export function useChessStats() {
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [stats, setStats] = useState<ChessRatings | null>(null)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    try {
      const { body } = await chessAPI.getPlayerStats(chessUsername)
      setStats({
        bullet: body.chess_bullet?.last?.rating || 0,
        blitz: body.chess_blitz?.last?.rating || 0,
        rapid: body.chess_rapid?.last?.rating || 0,
      })
    } catch (error) {
      console.error(`Error while fetching chess stats: ${error}`)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { stats, isLoading, refresh }
}
