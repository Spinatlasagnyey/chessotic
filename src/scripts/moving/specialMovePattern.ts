import { MovePattern } from "./movePattern.js";
import { Piece } from "../pieces/piece.svelte";
import { Move } from "./move.js";
import { PlayBoard } from "../board/playBoard.js";

export abstract class SpecialMovePattern extends MovePattern {
    specialMoveType: string
    constructor(opts: { pattern: string[]; IsRepeating?: boolean; RepeatCounter?: number; isJump?: boolean; needsClearPath?: boolean }, specialMoveType: string) {
        super(opts)
        this.specialMoveType = specialMoveType
    }

    abstract isPatternValid(piece?: Piece, move?: Move, board?: PlayBoard): boolean;
}