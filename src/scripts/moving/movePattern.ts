//import type { Square } from "./square.js";

import type { PieceType } from "../pieces/pieceType";

export class MovePattern {
    // x means can move there
    // . means cannot move there
    pattern: string[]

    // If true, the move direction can be repeated
    IsRepeating: boolean = false;

    // 0 = unlimited repetitions
    // 1 = apply pattern once
    // 2+ = apply pattern up to X times
    RepeatCounter: number = 0;

    //if true, the repeating move will be handled as one leap instead of as multiple jumps in one turn
    isJump: boolean = false;

    //only works if the movement is in one of the 8 directions
    needsClearPath: boolean = true;

    isEnPassantableBy: PieceType[] = new Array<PieceType>(); //Hier nochmal drüber nachdenken, wie ich das am besten abfrage

    constructor(opts: { pattern: string[]; IsRepeating?: boolean; RepeatCounter?: number; isJump?: boolean; needsClearPath?: boolean }) {
        this.pattern = opts.pattern
        this.IsRepeating = opts.IsRepeating ?? false
        this.RepeatCounter = opts.RepeatCounter ?? 0
        this.isJump = opts.isJump ?? false
        this.needsClearPath = opts.needsClearPath ?? true
    }

    setEnPassantableBy(pieceTypes: PieceType[]) {
        this.isEnPassantableBy = pieceTypes
    }
}