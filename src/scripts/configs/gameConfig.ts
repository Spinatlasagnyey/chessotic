import type { BoardConfig } from "./boardConfig"
import type { Piece } from "../pieces/piece.svelte"


export class GameConfig {
    boardConfig: BoardConfig
    pieces: Piece[]

    constructor(boardConfig: BoardConfig, pieces: Piece[]) {
        this.boardConfig = boardConfig
        this.pieces = pieces
    }
}