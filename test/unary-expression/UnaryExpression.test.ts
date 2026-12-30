import { evaluate } from "../../src";

function deepEqual(a, b) {
	expect(a).toEqual(b);
}

test("typeof", () => {
	const type = evaluate(
		`
 typeof 123;
  `
	);

	deepEqual(type, "number");
});

test("typeof before defined", () => {
	const type = evaluate(
		`

 typeof a; // a is not defined, it should equal 'undefined'
  `
	);

	deepEqual(type, "undefined");
});

test("typeof before var", () => {
	const type = evaluate(
		`

 typeof a;
var a;
  `
	);

	deepEqual(type, "undefined");
});

test("void", () => {
	const type = evaluate(
		`
 void 123;
  `
	);

	deepEqual(type, undefined);
});

test("delete", () => {
	const obj = evaluate(
		`
var obj = {
  a: 123
};

delete obj.a;

 obj;
  `
	);

	deepEqual(obj.a, undefined);
	deepEqual(Object.keys(obj).length, 0);
});

test("!", () => {
	const isTrue = evaluate(
		`
var isTrue = !false;

 isTrue;
  `
	);
	deepEqual(true, isTrue);
});

test("+", () => {
	const num = evaluate(
		`
var num = +("123");

 num;
  `
	);
	deepEqual(num, 123);
});

test("-", () => {
	const num = evaluate(
		`
var num = -("123");

 num;
  `
	);
	deepEqual(num, -123);
});

test("~", () => {
	const num = evaluate(
		`
var num = ~("123");

 num;
  `
	);
	deepEqual(num, -124);
});

test("getter trigger", () => {
	const v = evaluate(
		`
var triggerCount = 0;
var data = {
    get value(){
        triggerCount++
        return 1;
    }
};

-data.value;

+data.value;

!data.value;

~data.value;

void data.value;

typeof data.value;

delete data.value

triggerCount
  `
	);
	expect(v).toBe(6);
});

test("delete a variable", () => {
	const r = evaluate(`
var a = 1;
function f(p) {
  var v = 2;
  return [delete p, p, delete v, v, delete arguments, arguments.length];
}
b = 3;
[delete a, a, delete f, typeof f, delete b, typeof b, delete notDefined].concat(f(4));
`, {});

	deepEqual(r, [
		false, 1, false, "function", true, "undefined", true,
		false, 4, false, 2, false, 1
	]);
});

test("delete the result of an expression", () => {
	const r = evaluate(`
var o = { a: 1 }, n = 0;
function f() { n++; return o; }
[delete f(), delete (0, o.a), delete 5, delete null, n, o.a, delete f().a, n, o.a];
`);

	deepEqual(r, [true, true, true, true, 1, 1, true, 2, undefined]);
});
