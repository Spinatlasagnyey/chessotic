import { Move } from "./move";
import type { PlayBoard } from "../board/playBoard";
import type { Piece } from "../pieces/piece.svelte";
import type { Square } from "../square";
import { SpecialMovePattern } from "./specialMovePattern";
import type { Tile } from "../tile";
import type { MovePattern } from "./movePattern";
import type { PieceType } from "../pieces/pieceType";

class EnPassantMove {
    activeEnPassantSquare: Square | null = null
    activeEnPassantPiece: Piece | null = null
    enPassantableBy: PieceType[] | null = null
}

export class MoveValidator {
    
    board: PlayBoard
    private temporaryMoves: {
        from: Square
        to: Square
        movedPiece: Piece
        capturedPiece: Piece | null
    }[] = []
    madeEnPassantableMove: boolean = false
    currentEnPassantMove: EnPassantMove = new EnPassantMove()
    previousEnPassantMove: EnPassantMove = new EnPassantMove()

    constructor(board: PlayBoard) {
        this.board = board
    }

    validateMove(move: Move): boolean {
        if (!this.board.doesTileExist(move.from) || !this.board.doesTileExist(move.to)) {
            return false
        }

        const fromTile = this.board.tiles[move.from.x]?.[move.from.y]
        const toTile = this.board.tiles[move.to.x]?.[move.to.y]
        if (!fromTile?.piece || !toTile) {
            return false
        }

        const piece = fromTile.piece
        if (!this.isMoveAllowedByPattern(piece, move)) {
            // check if the move is a valid castling this is a toDo for later
            return false
        }

        // Check if the move would put the player's own king in check
        this.makeTempMove(move)
        if (!this.board.pieces.filter(p => p.team !== piece.team).every((opponentPiece) => {
            const targetPieces = this.board.getTargetPieces().filter(p => p.team === piece.team)
            const targetPiecePositions = targetPieces.map(p => p.position)
            // console.log(`Checking if piece with id ${piece.id} can attack any target pieces at positions: ${targetPiecePositions.map(pos => pos ? `(${pos.x}, ${pos.y})` : 'null').join(', ')}`)
            if (opponentPiece.position &&  targetPiecePositions.length > 0 && targetPiecePositions.some((pos) => {
                //console.log(`Checking if opponent piece with id ${opponentPiece.id} at position (${opponentPiece.position?.x}, ${opponentPiece.position?.y}) can attack target piece at position (${pos?.x}, ${pos?.y})`)
                return this.isMoveAllowedByPattern(opponentPiece, new Move(opponentPiece.position ?? { x: -1, y: -1 }, pos ?? { x: -1, y: -1 }))
            })) {
                return false
            }
            return true
        })) { 
            this.undoTempMove() 
            return false
        }
        this.undoTempMove()

        if (!this.checkTakeOptions(toTile, piece)) {
            return false
        }

        this.previousEnPassantMove = this.currentEnPassantMove
        this.currentEnPassantMove = new EnPassantMove()

        return true
    }

    checkTakeOptions(toTile: Tile, piece: Piece): boolean {
        if (toTile.piece) {
            if (toTile.piece.team === piece.team) {
                return false
            }
            else {
                this.board.takePiece(toTile.piece)
                return true
            }
        }

        // check if the move is a valid en passant
        if (this.previousEnPassantMove && this.previousEnPassantMove.activeEnPassantSquare && this.previousEnPassantMove.activeEnPassantPiece) {
            // console.log(`Checking for en passant: toTile (${toTile.x}, ${toTile.y}), activeEnPassantSquare (${this.previousEnPassantMove.activeEnPassantSquare.x}, ${this.previousEnPassantMove.activeEnPassantSquare.y}), activeEnPassantPiece id ${this.previousEnPassantMove.activeEnPassantPiece.id}`)
            if (toTile.x === this.previousEnPassantMove.activeEnPassantSquare.x && toTile.y === this.previousEnPassantMove.activeEnPassantSquare.y 
                && this.previousEnPassantMove.enPassantableBy?.includes(piece.type)
                && this.previousEnPassantMove.activeEnPassantPiece.team !== piece.team
            ) {
                this.board.takePiece(this.previousEnPassantMove.activeEnPassantPiece)
                return true
            }
        }

        return true
    }

    getValidTiles(position: Square): Square[] {
        const fromTile = this.board.tiles[position.x]?.[position.y]
        if (!fromTile?.piece) {
            return []
        }
        //console.log(`Getting valid tiles for piece with id ${fromTile.piece.id} at position (${position.x}, ${position.y})`)
        const piece = fromTile.piece
        const validTiles: Square[] = []
        for (let x = 0; x < this.board.tiles.length; x++) {
            for (let y = 0; y < (this.board.tiles[x]?.length ?? 0); y++) {
                const tile = this.board.tiles[x]?.[y]
                if (!tile || tile.piece?.team === piece.team) {
                    continue
                }

                const target = { x, y }
                if (this.isMoveAllowedByPattern(piece, new Move(position, target))) { //hier auf loop prüfen
                    validTiles.push(target)
                }
            }
        }
        return validTiles
    }

    makeTempMove(move: Move): void {
        if (!this.board.doesTileExist(move.from) || !this.board.doesTileExist(move.to)) {
            throw new Error('Cannot make a temporary move to or from a tile that does not exist.')
        }
        if (move.from.x === move.to.x && move.from.y === move.to.y) {
            throw new Error('Cannot make a temporary move to the same tile.')
        }

        const fromTile = this.board.tiles[move.from.x]?.[move.from.y]
        const toTile = this.board.tiles[move.to.x]?.[move.to.y]
        const movedPiece = fromTile?.piece
        if (!fromTile || !toTile || !movedPiece) {
            throw new Error('FromTile or ToTile is undefined or has no piece.')
        }

        const capturedPiece = toTile.piece
        fromTile.removePiece()
        if (capturedPiece) {
            toTile.removePiece()
        }
        toTile.placePiece(movedPiece)

        this.temporaryMoves.push({
            from: { x: move.from.x, y: move.from.y },
            to: { x: move.to.x, y: move.to.y },
            movedPiece,
            capturedPiece
        })
    }

    undoTempMove(): void {
        const temporaryMove = this.temporaryMoves[this.temporaryMoves.length - 1]
        if (!temporaryMove) {
            throw new Error('No temporary move to undo.')
        }

        const fromTile = this.board.tiles[temporaryMove.from.x]?.[temporaryMove.from.y]
        const toTile = this.board.tiles[temporaryMove.to.x]?.[temporaryMove.to.y]
        if (!fromTile || !toTile || fromTile.piece || toTile.piece !== temporaryMove.movedPiece) {
            throw new Error('Cannot undo the temporary move because the board position has changed.')
        }

        toTile.removePiece()
        fromTile.placePiece(temporaryMove.movedPiece)
        if (temporaryMove.capturedPiece) {
            toTile.placePiece(temporaryMove.capturedPiece)
        }
        this.temporaryMoves.pop()
    }

    private isMoveAllowedByPattern(piece: Piece, move: Move): boolean {
        for (const pattern of piece.patterns) {
            if (pattern instanceof SpecialMovePattern && !pattern.isPatternValid(piece, move, this.board)) {
                continue
            }

            const originX = Math.floor((pattern.pattern[0]?.length ?? 0) / 2)
            const originY = Math.floor(pattern.pattern.length / 2)
            const dx = move.to.x - move.from.x
            const dy = move.to.y - move.from.y

            for (let y = 0; y < pattern.pattern.length; y++) {
                for (let x = 0; x < pattern.pattern[y].length; x++) {
                    if (pattern.pattern[y][x] !== 'x') {
                        continue
                    }
                    //console.log(`Checking pattern at (${x}, ${y}) with origin at (${originX}, ${originY}) for move from (${move.from.x}, ${move.from.y}) to (${move.to.x}, ${move.to.y})`)
                    const offsetX = x - originX
                    const offsetY = y - originY
                    if (offsetX === 0 && offsetY === 0) {
                        continue
                    }

                    if (!pattern.IsRepeating) {
                        if (dx === offsetX && dy === offsetY) {
                            if (!pattern.needsClearPath || this.isPathClear(move.from, move.to)) {
                                this.wasEnPassantableMoveMade(pattern, move)
                                return true
                            }
                        }
                        continue
                    }

                    if (dx * offsetY !== dy * offsetX) {
                        continue
                    }

                    for (let repetitions = 1; pattern.RepeatCounter === 0 || repetitions <= pattern.RepeatCounter; repetitions++) {
                        const targetX = move.from.x + offsetX * repetitions
                        const targetY = move.from.y + offsetY * repetitions

                        if ((!this.board.doesTileExist({ x: targetX, y: targetY }) && !pattern.isJump) || this.isOutOfBounds({ x: targetX, y: targetY })) {
                            break
                        }
                        if (dx === offsetX * repetitions && dy === offsetY * repetitions) {
                            if (!pattern.needsClearPath || this.isPathClear(move.from, move.to)) {
                                this.wasEnPassantableMoveMade(pattern, move)
                                return true
                            }
                            break
                        }
                    }
                }
            }
        }
        return false
    }

    isOutOfBounds(square: Square): boolean {
        return square.x < 0 || square.y < 0 || square.x >= this.board.tiles.length || square.y >= (this.board.tiles[square.x]?.length ?? 0)
    }

    private wasEnPassantableMoveMade(pattern: MovePattern, move: Move): boolean {
        if (pattern.isEnPassantableBy && pattern.isEnPassantableBy.length > 0) {
            this.currentEnPassantMove.activeEnPassantSquare = { x: Math.floor((move.to.x + move.from.x) / 2), y: Math.floor((move.to.y + move.from.y) / 2) }
            this.currentEnPassantMove.activeEnPassantPiece = this.board.tiles[move.from.x]?.[move.from.y]?.piece ?? null
            this.currentEnPassantMove.enPassantableBy = pattern.isEnPassantableBy
            this.madeEnPassantableMove = true
        }
        else {
            this.madeEnPassantableMove = false
        }
        return this.madeEnPassantableMove
    }

    private isPathClear(from: Square, to: Square): boolean {
        const dx = to.x - from.x
        const dy = to.y - from.y
        const stepX = Math.sign(dx)
        const stepY = Math.sign(dy)
        let x = from.x + stepX
        let y = from.y + stepY
        if (stepX !== 0 && stepY !== 0 && Math.abs(dx) !== Math.abs(dy)) {
            return false
        }
        while (x !== to.x || y !== to.y) {
            if (!this.board.isTileFree({ x, y })) {
                return false
            }
            x += stepX
            y += stepY
        }
        return true
    }

}