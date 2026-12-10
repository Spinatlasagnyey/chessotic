import { BoardConfig } from "./configs/boardConfig";
import { PlayBoard } from "./board/playBoard";
import { Piece } from "./pieces/piece.svelte";
import { PieceType }from "./pieces/pieceType";
import { MovePattern } from "./moving/movePattern";
import { FirstMoveOnlyPattern } from "./moving/specialMoveTypes/firstMoveOnly";

export function TestLoad(): PlayBoard {
    const boardConfig = new BoardConfig([
        "........",
        "...xx...",
        "...xx...",
        "........",
        "........",
        "...xx...",
        "...xx...",
        "........"
    ])
    const playBoard = new PlayBoard({ width: 8, height: 8 })
    playBoard.loadFromBoardConfig(boardConfig)

    const customPatterns = [new MovePattern({ pattern: ["xxx", "x.x", "x.x"], IsRepeating: true, RepeatCounter: 0, isJump: true, needsClearPath: false })]
    const bishopPatterns = [new MovePattern({ pattern: ["x.x", "...", "x.x"], IsRepeating: true, RepeatCounter: 0, isJump: false, needsClearPath: false })]
    const pawnFirstMovePattern = new FirstMoveOnlyPattern({ pattern: [".x.", "...", "...", "...", "..."], IsRepeating: false, RepeatCounter: 0, isJump: false, needsClearPath: true })
    const pawnPatterns = [new MovePattern({ pattern: [".x.", "...", "..."], IsRepeating: false, RepeatCounter: 0, isJump: false, needsClearPath: true }),
        pawnFirstMovePattern]

    const kingType = new PieceType({ id: "6", name: "King", movePatterns: [new MovePattern({ pattern: ["xxx", "x.x", "xxx"], IsRepeating: false, RepeatCounter: 0, isJump: false, needsClearPath: true })], imageUrl: "king.img", isTargetPiece: true })
    const customType = new PieceType({ id: "0", name: "Custom", movePatterns: customPatterns, imageUrl: "custom.img" })
    const bishopType = new PieceType({ id: "3", name: "Bishop", movePatterns: bishopPatterns, imageUrl: "bishop.img" })
    const pawnType = new PieceType({ id: "1", name: "Pawn", movePatterns: pawnPatterns, imageUrl: "pawn.img" })
    pawnType.addPromotionList([bishopType])
    pawnFirstMovePattern?.setEnPassantableBy?.([pawnType, bishopType])

    const king = new Piece({id: "6", type: kingType, team: 1})
    const customPiece = new Piece({id: "0", type: customType, team: 2})
    const bishop = new Piece({id: "3", type: bishopType, team: 1})
    const pawn = new Piece({id: "1", type: pawnType, team: 2})

    playBoard.placePiece(customPiece, { x: 1, y: 4 })
    playBoard.placePiece(bishop, { x: 1, y: 1 })
    playBoard.placePiece(pawn, { x: 2, y: 7 })
    playBoard.placePiece(king, { x: 1, y: 0 })
    return playBoard
}