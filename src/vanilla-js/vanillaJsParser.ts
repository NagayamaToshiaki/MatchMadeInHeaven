import {Parser} from "../parser.js";

/**
 * A pattern matching parser for vanilla JavaScript.
 * */
export class VanillaJsParser implements Parser {
    constructor() {
    }

    parse(matcher: string): string {
        return matcher;
    }
}