import { evaluate, Interpreter } from "../../src";

function deepEqual(a, b) {
	expect(a).toEqual(b);
}

test("+", () => {
	const num = evaluate(
		`
1 + 2;
  `
	);
	deepEqual(num, 3);
});

test("+=", () => {
	const num = evaluate(
		`
var a = 1;
var b = 2;
a += 2;

  `
	);
	deepEqual(num, 3);
});

test("compound assignment reads the original value before the right side", () => {
	deepEqual(evaluate("var x = 1; x += (x = 5); x"), 6);
	deepEqual(evaluate("var x = 7; x /= x++; x"), 1);
});

test("compound assignment evaluates the target and its getter once before the right side", () => {
	const result = evaluate(`
		var log = "";
		var obj = {
			get x() { log += "get "; return 2; },
			set x(value) { log += "set " + value; }
		};
		function key() { log += "key "; return "x"; }
		function rhs() { log += "rhs "; return 3; }
		obj[key()] *= rhs();
		log;
	`);
	deepEqual(result, "key get rhs set 6");
});

test("-", () => {
	const num = evaluate(
		`
 2 - 1;
  `
	);
	deepEqual(num, 1);
});

test("-=", () => {
	const num = evaluate(
		`
var a = 1;
var b = 2;
a -= 2;

  `
	);
	deepEqual(num, -1);
});

test("*", () => {
	const num = evaluate(
		`
 2 * 1;
  `
	);
	deepEqual(num, 2);
});

test("**", () => {
	const inst = new Interpreter({}, { ecmaVersion: 10 });
	const num = inst.evaluate(
		`
 2 ** 3;
  `
	);
	deepEqual(num, 8);
});

test("*=", () => {
	const num = evaluate(
		`
var a = 1;
var b = 2;
a *= 2;

  `
	);
	deepEqual(num, 2);
});

test("**=", () => {
	const inst = new Interpreter({}, { ecmaVersion: 10 });
	const num = inst.evaluate(
		`
var a = 2;
var b = 3;
a **= b;

  `
	);
	deepEqual(num, 8);
});

test("/", () => {
	const num = evaluate(
		`
 2 / 1;
  `
	);
	deepEqual(num, 2);
});

test("/=", () => {
	const num = evaluate(
		`
var a = 1;
var b = 2;
a /= 2;

  `
	);
	deepEqual(num, 0.5);
});

test("%", () => {
	const num = evaluate(
		`
 2 % 1;
  `
	);
	deepEqual(num, 0);
});

test("%=", () => {
	const num = evaluate(
		`
var a = 1;
var b = 2;
a %= 2;

  `
	);
	deepEqual(num, 1);
});

test(">", () => {
	const output = evaluate(
		`
 2 > 2;
  `
	);
	deepEqual(output, false);
});

test(">=", () => {
	const output = evaluate(
		`
 2 >= 2;
  `
	);
	deepEqual(output, true);
});

test("<", () => {
	const output = evaluate(
		`
 2 < 2;
  `
	);
	deepEqual(output, false);
});

test("<=", () => {
	const output = evaluate(
		`
 2 <= 2;
  `
	);
	deepEqual(output, true);
});

test(">>", () => {
	const output = evaluate(
		`
 2 >> 2;
  `
	);
	deepEqual(output, 0);
});

test(">>>", () => {
	const output = evaluate(
		`
 2 >>> 2;
  `
	);
	deepEqual(output, 0);
});

test("<<", () => {
	const output = evaluate(
		`
 2 << 2;
  `
	);
	deepEqual(output, 8);
});

test("&", () => {
	const output = evaluate(
		`
 2 & 2;
  `
	);
	deepEqual(output, 2);
});

test("|", () => {
	const output = evaluate(
		`
 2 | 2;
  `
	);
	deepEqual(output, 2);
});

test("instanceof recognizes the built-in Function even through an alias", () => {
	const result = evaluate(`
		function f() {}
		var F = Function;
		[f instanceof Function, new Function("return 1") instanceof F,
		 Math.abs instanceof F, {} instanceof F];
	`);
	expect(result).toEqual([true, true, true, false]);
});

test("instanceof respects a shadowed Function", () => {
	expect(evaluate(`
		function C() {}
		(function (Function) {
			return [C instanceof Function, new C() instanceof Function];
		})(C);
	`)).toEqual([false, true]);
});

test("instanceof Function recognizes objects inheriting from the exposed Function.prototype", () => {
	expect(evaluate("Object.create(Function.prototype) instanceof Function;")).toBe(true);
});

test("instanceof Function returns false for primitives", () => {
	expect(evaluate(`
		[null instanceof Function, undefined instanceof Function,
		 0 instanceof Function, "fn" instanceof Function, false instanceof Function];
	`)).toEqual([false, false, false, false, false]);
});

test("instanceof Function does not call an overridden isPrototypeOf", () => {
	const original = Object.prototype.isPrototypeOf;
	let result;
	try {
		Object.prototype.isPrototypeOf = () => true;
		result = evaluate("({}) instanceof Function;");
	} finally {
		Object.prototype.isPrototypeOf = original;
	}
	expect(result).toBe(false);
});

test("instanceof Function queries a proxy's prototype only once", () => {
	const getPrototypeOf = jest.fn(() => null);
	const value = new Proxy({}, { getPrototypeOf });
	expect(evaluate("value instanceof Function;", { value })).toBe(false);
	expect(getPrototypeOf).toHaveBeenCalledTimes(1);
});

test("instanceof respects a custom Symbol.hasInstance on the built-in Function", () => {
	Object.defineProperty(Interpreter.Function, Symbol.hasInstance, {
		configurable: true,
		value: () => false,
	});
	try {
		expect(evaluate("Math.abs instanceof Function;")).toBe(false);
	} finally {
		Reflect.deleteProperty(Interpreter.Function, Symbol.hasInstance);
	}
});
