import { Piece } from '../pieces/piece.svelte';
import {Tile} from '../tile';
import { MoveValidator } from '../moving/moveValidator';
import type { Square } from '../square';
import { BoardConfig } from '../configs/boardConfig';
import { GameConfig } from '../configs/gameConfig';
import { Move } from '../moving/move';

export class PlayBoard {
    //still need some sort of Object to save the move history, maybe a MoveHistory class that saves the moves and can undo them4
    moveNumber: number = 0 //temp
    pieces: Piece[]
    capturedPieces: Piece[] = []
    tiles: (Tile | undefined)[][]
    boardSize: { width: number, height: number }
    moveValidator: MoveValidator = new MoveValidator(this)

    constructor(boardSize: { width: number, height: number }) {
        this.pieces = []
        this.tiles = []
        this.boardSize = boardSize
    }

    placePiece(piece: Piece, square: Square) {
        const tile = this.tiles[square.x]?.[square.y]
        if (!tile) {
            throw new Error(`Tile at (${square.x}, ${square.y}) does not exist.`)
        }
        if (!this.isTileFree(square)) {
            throw new Error(`Tile at (${square.x}, ${square.y}) is already occupied.`)
        }
        tile.placePiece(piece)
        this.pieces.push(piece)
    }

    movePiece(piece: Piece, toSquare: Square) {
        if (!this.doesTileExist(toSquare)) {
            throw new Error(`Tile at (${toSquare.x}, ${toSquare.y}) does not exist.`)
        }
        const fromSquare = piece.position
        if (!fromSquare) {
            throw new Error(`Piece with id ${piece.id} is not on the board.`)
        }
        if (!this.moveValidator.validateMove(new Move(fromSquare, toSquare))) {
            throw new Error(`Invalid move for piece with id ${piece.id}.`)
        }
        const fromTile = this.tiles[fromSquare.x][fromSquare.y]
        if (!fromTile) {
            throw new Error(`Tile at (${fromSquare.x}, ${fromSquare.y}) does not exist.`)
        }
        fromTile.removePiece()
        const toTile = this.tiles[toSquare.x]?.[toSquare.y]
        if (!toTile) {
            throw new Error(`Tile at (${toSquare.x}, ${toSquare.y}) does not exist.`)
        }
        if (toTile.piece) {
            const capturedPiece = toTile.removePiece()
            this.capturedPieces.push(capturedPiece)
        }
        toTile.placePiece(piece)
        piece.hasMoved = true
        if (toTile.isPromotionTile && piece.type.promotesTo.length > 0) {
            piece.promoteTo(piece.type.promotesTo[0]) // Here I still need to implement a way to choose which piece to promote to---------------------------------------
            console.log(`Piece with id ${piece.id} has reached a promotion tile at (${toSquare.x}, ${toSquare.y}).`)
        }
        console.log(`Moved piece with id ${piece.id} from (${fromSquare.x}, ${fromSquare.y}) to (${toSquare.x}, ${toSquare.y}).`)
        this.moveNumber++
    }

    takePiece(piece: Piece) {
        const piecePosition = piece.position ?? { x: undefined, y: undefined }
        if (piecePosition.x !== undefined || piecePosition.y !== undefined) {
            const tile = this.tiles[piecePosition.x][piecePosition.y]
            if (tile) {
                tile.takePiece()
                this.capturedPieces.push(piece)
                console.log(`Piece with id ${piece.id} has been taken.`)
            }
        }
    }

    isTileFree(square: Square): boolean {
        return this.tiles[square.x]?.[square.y]?.piece === null
    }

    doesTileExist(square: Square): boolean {
        return this.tiles[square.x] !== undefined && this.tiles[square.x][square.y] !== undefined
    }

    getTargetPieces(): Piece[] {
        //console.log(`Getting target pieces: ${this.pieces.filter(piece => piece.type.isTargetPiece).map(piece => piece.id).join(', ')}`)
        return this.pieces.filter(piece => piece.type.isTargetPiece)
    }

    loadFromBoardConfig(boardConfig: BoardConfig) {
        const layout = boardConfig.boardLayout
        const width = Math.max(0, ...layout.map((row) => row.length))
        const height = layout.length
        this.boardSize = { width, height }
        this.tiles = Array.from({ length: width }, (_, x) =>
            Array.from({ length: height }, (_, y) => {
                const marker = layout[y]?.[x]
                if (marker === 'x') {
                    return undefined
                }
                if (marker !== '.') {
                    throw new Error(`Invalid board marker "${marker}" at (${x}, ${y}).`)
                }
                const color = (x + y) % 2 === 0 ? 'white' : 'black'
                return new Tile(x, y, color)
            })
        )
    }

    loadFromGameConfig(gameConfig: GameConfig) {
        this.loadFromBoardConfig(gameConfig.boardConfig)
        for (const piece of gameConfig.pieces) {
            if (piece.position) {
                this.placePiece(piece, piece.position)
            }
        }
    }
}