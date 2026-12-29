import { evaluate, Interpreter } from "../../src";

test("VariableDeclaration-var1", () => {
	const a = evaluate(
		`
var a = 123;

  `
	);

	expect(a).toEqual(undefined);
});

test("VariableDeclaration-var2", () => {
	const a = evaluate(
		`
var a = 123;
a;
  `
	);

	expect(a).toEqual(123);
});

test("VariableDeclaration-var3", () => {
	const a = evaluate(
		`
function _t1(){
  var a = 123;
  return a;
}
_t1();
    `
	);
	expect(a).toEqual(123);
});

test("VariableDeclaration-var4", () => {
	const a = evaluate(
		`
name = "story"
var name;
    `
	);
	expect(a).toEqual("story");
});

test("VariableDeclaration-var5", () => {
	const a = evaluate(
		`
var name = "hello"
name = "world"
    `
	);
	expect(a).toEqual("world");
});

test("VariableDeclaration-var6", () => {
	const func = evaluate(
		`
function run(){
  var name = "world";
  return name;
}

run

      `
	);

	expect(func()).toEqual("world");
});

test("VariableDeclaration-var7", () => {
	const a = evaluate(
		`
  name = "world";
  name = "hello";

      `
	);

	expect(a).toEqual("hello");
});

test("VariableDeclaration-var8", () => {
	const a = evaluate(
		`
function r(){
    return 'a'
}

var a = {n: 2, a: 1+1, c: r()+1,d: [1,2,r()]};

a
      `
	);

	expect(a).toEqual({
		n: 2,
		a: 2,
		c: "a1",
		d: [1, 2, "a"],
	});
});

test("VariableDeclaration-var8", () => {
	const a = evaluate(
		`
var a = {
    b: 1,
    c: 1,
    xy: '1',
    z: {
        p:1,
        kk: 1
    }
}

a.b = 2;
a['c'] = 2
a['x'+'y'] = 2
a.z['k'+'k'] = 2
a.z.p = 2

a
      `
	);

	expect(a).toEqual({
		b: 2,
		c: 2,
		xy: 2,
		z: {
			p: 2,
			kk: 2,
		},
	});
});

test("VariableDeclaration-var9", () => {
	const a = evaluate(
		`
        var a = undefined;
        a;

        `,
		Object.create(null)
	);

	expect(a).toEqual(undefined);
});

test("VariableDeclaration-var10", () => {
	const a = evaluate(
		`
        var a = {v:1};
        a.p = a = {v:2};
        a.p;

        `,
		Object.create(null)
	);

	expect(a).toEqual(undefined);
});

test("variable initialization does not query a proxy's prototype before instanceof", () => {
	const result = evaluate(`
		var calls = 0;
		var proxy = new Proxy({}, {
			getPrototypeOf: function () {
				return ++calls === 1 ? null : Object.getPrototypeOf(Math.abs);
			}
		});
		[calls, proxy instanceof Function, calls];
	`, Object.create(null));

	expect(result).toEqual([0, false, 1]);
});

test("a throwing initializer stops later assignments and preserves the next expression", () => {
	const result = evaluate(`
		var log = [];
		function fail() { throw 7; }
		try {
			var first = log.push(1), second = fail(), third = log.push(2);
		} catch (e) {
			log.push(e);
		}
		[log, first, typeof second, typeof third];
	`, Object.create(null));

	expect(result).toEqual([[1, 7], 1, "undefined", "undefined"]);
});

test("an interpreter can be reused after an initializer throws", () => {
	const interpreter = new Interpreter(Object.create(null));
	expect(() => interpreter.evaluate("var a = missing;")).toThrow(ReferenceError);
	expect(interpreter.evaluate("40 + 2;")).toBe(42);
});
