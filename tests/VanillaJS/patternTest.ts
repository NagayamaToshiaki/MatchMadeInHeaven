import {expect, test} from "vitest";
import {parse} from "../../src/parser.js"
test("no parse", () => {
    expect(parse(`42`, "vanilla-js")).toBe(`42`);
    expect(parse(`"42"`, "vanilla-js")).toBe(`"42"`);
    expect(parse(`"Number"`, "vanilla-js")).toBe(`Number`);
})
test("Value patterns", () => {
    expect(parse("foo is 42", "vanilla-js")).toBe("foo === 42");
    expect(parse("bar is 42", "vanilla-js")).toBe("bar === 42");
    expect(parse(`foo is "42"`, "vanilla-js")).toBe('foo === "42"');
    expect(parse("foo is 0", "vanilla-js")).toBe("foo === 0");
    expect(parse("foo is +0", "vanilla-js")).toBe("Object.is(foo, +0)");
    expect(parse("foo is -0", "vanilla-js")).toBe("Object.is(foo, -0)");
    expect(parse(`foo is null`, "vanilla-js")).toBe('foo === null');
    expect(parse(`foo is undefined`, "vanilla-js")).toBe('foo === undefined');
});
test("Extractor patterns", () =>{
    expect(parse("foo is Number", "vanilla-js")).toBe(`typeof foo === "number"`);
    expect(parse("foo is Boolean", "vanilla-js")).toBe(`typeof foo === "boolean"`);
    expect(parse("foo is String", "vanilla-js")).toBe(`typeof foo === "string"`);
    expect(parse("foo is BigInt", "vanilla-js")).toBe(`typeof foo === "bigint"`);
    expect(parse("foo is Map", "vanilla-js")).toBe(`foo instanceof Map`);
})
test("Array patterns", () => {
    expect(parse(`foo is ["foo"]`, "vanilla-js")).toBe(`Array.isArray(foo) && foo.length === 1 && foo[0] === "foo"`);
    expect(parse(`foo is ["foo", ...]`, "vanilla-js")).toBe(`Array.isArray(foo) && foo[0] === "foo"`);
    expect(parse(`foo is ["foo", 42]`, "vanilla-js")).toBe(`Array.isArray(foo) && foo.length === 2 && foo[0] === "foo" && foo[1] === 42`);
});
test("Object patterns", () => {
    expect(parse(`foo is {foo}`, "vanilla-js")).toBe(`foo !== null && typeof foo === "object" && Object.hasOwn(foo, "foo")`);
    expect(parse(`foo is {foo: Number}`, "vanilla-js")).toBe(`foo !== null && typeof foo === "object" && Object.hasOwn(foo, "foo") && typeof foo.foo === "number"`);
    expect(parse(`foo is {foo, bar}`, "vanilla-js")).toBe(`foo !== null && typeof foo === "object" && Object.hasOwn(foo, "foo") && Object.hasOwn(foo, "bar")`);
    expect(parse(`foo is {foo, bar: {baz: "qux"}}`, "vanilla-js")).toBe(`foo !== null && typeof foo === "object" && Object.hasOwn(foo, "foo") && Object.hasOwn(foo, "bar") && foo.bar !== null && typeof foo.bar === "object" && Object.hasOwn(foo.bar, "baz") && foo.bar.baz === "qux"`);
});
test("Combination of array and object patterns", () => {
    expect(parse(`foo is [{foo}]`, "vanilla-js")).toBe(`Array.isArray(foo) && foo.length === 1 && foo[0] !== null && typeof foo[0] === "object" && Object.hasOwn(foo[0], "foo")`);
})
test("Guard patterns", () => {
    expect(parse(`foo is if(foo < 10)`, "vanilla-js")).toBe(`foo < 10`);
    expect(parse(`foo is if(bar < 10)`, "vanilla-js")).toBe(`bar < 10`);
})
test("Combinator patterns", () => {
    expect(parse(`foo is 42 or "42"`, "vanilla-js")).toBe(`foo === 42 || foo === "42"`);
    expect(parse(`foo is Number and if(foo < 10)`), "vanilla-js").toBe(`typeof foo === "number" && foo < 10`);
    expect(parse(`foo is 42 or "42" or "Answer to the Ultimate Question of Life, the Universe, and Everything"`, "vanilla-js")).toBe(`foo === 42 || foo === "42" || foo === "Answer to the Ultimate Question of Life, the Universe, and Everything"`);
    expect(parse(`foo is Number and if(foo < 10) and if(foo > 0)`), "vanilla-js").toBe(`typeof foo === "number" && foo < 10 && foo > 0`);
    expect(parse(`foo is not null`, "vanilla-js")).toBe('foo !== null');
    expect(parse(`foo is (Number and if(foo < 10)) or String`, "vanilla-js")).toBe(`(typeof foo === "number" && foo < 10) || typeof foo === "string"`);
    expect(parse(`foo is Number and (if(foo < 10) or String)`, "vanilla-js")).toBe(`typeof foo === "number" && (foo < 10 || typeof foo === "string")`);
})
test("Invalid patterns", () => {
    expect(parse(`foo is var bar`, "vanilla-js")).toThrow(`Cannot declare bindings without if clause.`);
    expect(parse(`foo is let bar`, "vanilla-js")).toThrow(`Cannot declare bindings without if clause.`);
    expect(parse(`foo is const bar`, "vanilla-js")).toThrow(`Cannot declare bindings without if clause.`);
    expect(parse(`foo is "42`, "vanilla-js")).toThrow(`Code seems to be incomplete.`);
    expect(parse(`foo is ["foo"`, "vanilla-js")).toThrow(`Code seems to be incomplete.`);
    expect(parse(`foo is if(foo < 10`, "vanilla-js")).toThrow(`Code seems to be incomplete.`);
    expect(parse(`foo is Number and if(foo < 10) or String`, "vanilla-js")).toThrow(`Parentheses must be used to explicitly provide an ordering.`);
    expect(parse(`foo is ["foo", ...}`, "vanilla-js")).toThrow(`A lone ... is not valid in an object pattern.`);
})