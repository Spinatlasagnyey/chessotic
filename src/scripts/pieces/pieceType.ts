import type { MovePattern } from "../moving/movePattern";

export class PieceType {
    id: string
    name: string
    movePatterns: MovePattern[]
    imageUrl: string
    isTargetPiece: boolean = false
    promotesTo: PieceType[]

    constructor(opts: { id: string; name: string; movePatterns: MovePattern[]; imageUrl: string; promotesTo?: PieceType[], isTargetPiece?: boolean}) {
        this.id = opts.id
        this.name = opts.name
        this.movePatterns = opts.movePatterns
        this.imageUrl = opts.imageUrl
        this.promotesTo = opts.promotesTo ?? new Array<PieceType>()
        this.isTargetPiece = opts.isTargetPiece ?? false
    }

    addPromotionList(promotesTo: PieceType[]) {
        this.promotesTo = promotesTo
    }
}