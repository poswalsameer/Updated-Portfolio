import { chessUsername } from "@/constants"
import { useChessStats } from "@/hooks/use-chess-stats"
import { BlitzChess, BulletChess, RapidChess } from "@/components/svgs"

export default function Chess() {
  const { stats, isLoading } = useChessStats()

  const cards = [
    { name: "Bullet", rating: stats?.bullet, Icon: BulletChess },
    { name: "Blitz", rating: stats?.blitz, Icon: BlitzChess },
    { name: "Rapid", rating: stats?.rapid, Icon: RapidChess },
  ]

  return (
    <>
      <div className="flex-1 flex flex-col justify-center gap-4 px-5 pt-2">
        <div className="grid grid-cols-3 gap-3">
          {cards.map(({ name, rating, Icon }) => (
            <div key={name} className="os-well flex items-center gap-3 px-3 py-3">
              <Icon className="w-8 h-8 shrink-0 fill-[#2b2b2b]" />
              <div className="flex flex-col">
                <span className="text-[11px] text-[#333]">{name}</span>
                <span className="text-[20px] font-bold leading-tight tabular-nums">
                  {isLoading ? "—" : rating || "N/A"}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="h-[14px]">
          {isLoading && <div className="os-progress is-indeterminate" role="progressbar" aria-label="Loading ratings" />}
        </div>
      </div>
      <div className="os-statusbar">
        <a href={`https://www.chess.com/member/${chessUsername}`} target="_blank" rel="noopener noreferrer">
          chess.com/member/{chessUsername}
        </a>
      </div>
    </>
  )
}
