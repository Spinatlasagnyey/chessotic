import { SpecialMovePattern } from "../specialMovePattern.js";
import { Piece } from "../../pieces/piece.svelte";
import { Move } from "../move.js";
import { PlayBoard } from "../../board/playBoard.js";

export class FirstMoveOnlyPattern extends SpecialMovePattern {
    constructor(opts: { pattern: string[]; IsRepeating?: boolean; RepeatCounter?: number; isJump?: boolean; needsClearPath?: boolean }) {
        super(opts, "firstMoveOnly");
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    isPatternValid(piece?: Piece, move?: Move, board?: PlayBoard): boolean {
        if (piece?.hasMoved) {
            return false;
        }
        return true;
    }
}