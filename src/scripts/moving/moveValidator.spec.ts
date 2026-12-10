import { describe, expect, it } from 'vitest'
import { BoardConfig } from '../configs/boardConfig'
import { PlayBoard } from '../board/playBoard'
import { Piece } from '../pieces/piece.svelte'
import { PieceType } from '../pieces/pieceType'
import { MovePattern } from './movePattern'
import { Move } from './move'

describe('MoveValidator.getValidTiles', () => {
    it('returns legal destinations without changing occupied tiles', () => {
        const board = new PlayBoard({ width: 0, height: 0 })
        board.loadFromBoardConfig(new BoardConfig(Array(5).fill('.....')))
        const rookType = new PieceType({
            id: 'rook',
            name: 'Rook',
            imageUrl: '',
            movePatterns: [new MovePattern({ pattern: ['.x.', 'xxx', '.x.'], IsRepeating: true })]
        })
        const rook = new Piece({ type: rookType, team: 0 })
        const teammate = new Piece({ type: rookType, team: 0 })
        const opponent = new Piece({ type: rookType, team: 1 })

        board.placePiece(rook, { x: 2, y: 2 })
        board.placePiece(teammate, { x: 2, y: 4 })
        board.placePiece(opponent, { x: 4, y: 2 })

        expect(board.moveValidator.getValidTiles({ x: 2, y: 2 })).toEqual([
            { x: 0, y: 2 },
            { x: 1, y: 2 },
            { x: 2, y: 0 },
            { x: 2, y: 1 },
            { x: 2, y: 3 },
            { x: 3, y: 2 },
            { x: 4, y: 2 }
        ])
        expect(board.tiles[4][2]?.piece).toBe(opponent)
        expect(opponent.hasBeenTaken).toBe(false)
    })

    it('returns no destinations when there is no piece at the position', () => {
        const board = new PlayBoard({ width: 0, height: 0 })
        board.loadFromBoardConfig(new BoardConfig(['...']))

        expect(board.moveValidator.getValidTiles({ x: 0, y: 0 })).toEqual([])
    })

    it('temporarily moves a piece and restores a captured piece without changing capture state', () => {
        const board = new PlayBoard({ width: 0, height: 0 })
        board.loadFromBoardConfig(new BoardConfig(['...']))
        const pieceType = new PieceType({
            id: 'piece',
            name: 'Piece',
            imageUrl: '',
            movePatterns: []
        })
        const movingPiece = new Piece({ type: pieceType, team: 0 })
        const capturedPiece = new Piece({ type: pieceType, team: 1 })
        const move = new Move({ x: 0, y: 0 }, { x: 1, y: 0 })
        board.placePiece(movingPiece, move.from)
        board.placePiece(capturedPiece, move.to)

        board.moveValidator.makeTempMove(move)

        expect(board.tiles[0][0]?.piece).toBeNull()
        expect(board.tiles[1][0]?.piece).toBe(movingPiece)
        expect(movingPiece.position).toEqual(move.to)
        expect(capturedPiece.position).toBeNull()
        expect(capturedPiece.hasBeenTaken).toBe(false)
        expect(board.capturedPieces).toEqual([])

        board.moveValidator.undoTempMove()

        expect(board.tiles[0][0]?.piece).toBe(movingPiece)
        expect(board.tiles[1][0]?.piece).toBe(capturedPiece)
        expect(movingPiece.position).toEqual(move.from)
        expect(capturedPiece.position).toEqual(move.to)
        expect(capturedPiece.hasBeenTaken).toBe(false)
        expect(board.capturedPieces).toEqual([])
    })
})
