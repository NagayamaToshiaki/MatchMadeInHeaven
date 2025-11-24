import {ParserFactory} from "./factory.js";

/**
 * The options for the pattern matching parser.
 * */
export type ParserOption = "vanilla-js" | "typescript" | "zod-schema";

/**
 * An interface for a parser.
 * */
export type Parser = {
    /**
     * parses given matcher pattern to something the parser is handling.
     * @param matcher a JavaScript to translate.
     * */
    parse: (matcher: string) => string;
}

/**
 * This type is for a parser factory function.
 * @param name an option for output.
 * */
export type Factory = (name: ParserOption) => Parser;

/**
 * Validates given option is a ParserOption.
 * @param opt a string to validate.
 * */
export const isOption = (opt: string): opt is ParserOption => {
    return opt === "vanilla-js" || opt === "typescript" || opt === "zod-schema";
}

/**
 * parses given ECMAScript pattern matching snippet to a specified option.
 * @param matcher a pattern matching snippet.
 * @param options an option for output.
 * */
export const parse = (matcher: string, options?: ParserOption): string => {
    return ParserFactory(options ?? "vanilla-js").parse(matcher);
}