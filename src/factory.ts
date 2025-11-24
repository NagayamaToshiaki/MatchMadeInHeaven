import {Factory, ParserOption} from "./parser.js";
import {VanillaJsParser} from "./vanilla-js/vanillaJsParser.js";

export const ParserFactory: Factory = (name: ParserOption) => {
    switch (name) {
        case "vanilla-js":
            return new VanillaJsParser();
        default:
            throw new Error("UNDER CONSTRUCTION");
    }
}
