import { readFile } from "fs/promises";
import {ParserOption, parse} from "./src/parser.js";
import {writeFile} from "node:fs/promises";
import meow from "meow";
import {lstatSync, readdirSync} from "node:fs";
import {resolve, basename} from "path";


const {input: inputs, flags: {to, option}} = meow(`
    Usage
        $ matchMadeInHeaven [input]... --to [outputDir] --option [option]
    Input
        Either input file or directory.
        Can declare multiple times.
    Options
        --to, -t output directory. Required.
        --option, -o output option. Either "vanilla-js", "typescript" or "zod-schema";
    Examples
        $ matchMadeInHeaven foo.js --to bar --option "vanilla-js"
`, {
    importMeta: import.meta,
    flags: {
        to: {
            type: "string",
            shortFlag: "t",
            isRequired: true
        },
        option: {
            type: "string",
            shortFlag: "o",
            choices: ["vanilla-js", "typescript", "zod-schema"]
        },
    }
});

const openFiles = async (fileName: string, outputDir: string, option?: string) => {
    console.log(`Now reading File: ${fileName}`);
    let file: string;
    try{
        file = await readFile(fileName, { encoding: "utf8" });
    } catch (e) {
        console.error(`File ${fileName} does not exist.`);
        throw e;
    }
    console.log(`Before: ${file}`);
    let result: string;
    try {
        result = parse(file, option as ParserOption);
    } catch (e) {
        console.error(`Cannot parse ${fileName}`);
        throw e;
    }
    console.log(`After: ${result}`);
    const outputFileName = resolve(outputDir, basename(fileName));
    await writeFile(outputFileName, result);
    console.log(`Writing to File: ${outputFileName}`);
}

const promises =
    inputs.map(async (directoryOrFileName) => {
        try {
            console.log(`Now reading File: ${directoryOrFileName}`);
            if (lstatSync(directoryOrFileName).isDirectory()) {
                return Promise.all(readdirSync(directoryOrFileName).map(fileName => openFiles(fileName, to, option)))
                    .then(() => {})
                    .catch(console.error);
            } else {
                return openFiles(directoryOrFileName, to, option);
            }
        } catch {
            console.error(`File ${directoryOrFileName} does not exist.`);
        }
    });
await Promise.allSettled(promises);

export { type ParserOption, parse }