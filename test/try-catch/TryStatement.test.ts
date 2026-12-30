import { evaluate } from "../../src";

function deepEqual(a, b) {
	expect(a).toEqual(b);
}

test("TryStatement", () => {
	const obj = evaluate(
		`
var obj = {
  runTry: false,
  runError: false
};

try {
  obj.runTry = true;
} catch (err) {
  obj.runError = true;
}

 obj;
  `
	);

	deepEqual(true, obj.runTry);
	deepEqual(false, obj.runError);
});

test("TryStatement-with-throw", () => {
	const obj = evaluate(
		`
var obj = {
  runTry: false,
  runError: false
};

try {
  obj.runTry = true;
  throw new Error("invalid ...");
} catch (err) {
  obj.runError = true;
}

 obj;
  `
	);

	deepEqual(true, obj.runTry);
	deepEqual(true, obj.runError);
});

test("TryStatement with finally", () => {
	const obj = evaluate(
		`
var obj = {
  runTry: false,
  runError: false,
  runFinally: false
};

try {
  obj.runTry = true;
} catch (err) {
  obj.runError = true;
}finally{
  obj.runFinally = true;
}

 obj;
  `
	);

	deepEqual(true, obj.runTry);
	deepEqual(false, obj.runError);
	deepEqual(true, obj.runFinally);
});

test("continue in try block nest loop", () => {
	const arr = evaluate(
		`
var result = [];
var i = 0;

while(i<5){
  i++;
  try {
    if (i %2 === 0){
      continue; // continue the loop
    }
  } catch (err) {
    //
  }
  result.push(i);
}

 result;
  `
	);
	deepEqual(arr, [1, 3, 5]);
});

test("continue in catch block nest loop", () => {
	const arr = evaluate(
		`
var result = [];
var i = 0;

while(i<5){
  i++;
  try {
    if (i %2 === 0){
      throw new Error();
    }
  } catch (err) {
    //
    continue
  }
  result.push(i);
}

 result;
  `
	);
	deepEqual(arr, [1, 3, 5]);
});

test("continue in finally block nest loop", () => {
	const arr = evaluate(
		`
var result = [];
var i = 0;

while(i<5){
  i++;
  try {
    //
  } catch (err) {
    //
  }finally{
    if (i %2 === 0){
      continue;
    }
  }
  result.push(i);
}

 result;
  `
	);
	deepEqual(arr, [1, 3, 5]);
});

test("try-catch reset scope", () => {
	const a = evaluate(
		`
function m1(){
    var title = 'm1'

    throw 'error'
}
function m2(){
    var title = 'm2';
    m1();
    
}
function m3(){
    var title = 'm3';
    try {
        m2();
    } catch(e) {
      return  title
    }
}

m3()
  `
	);
	deepEqual(a, "m3");
});

test("try-catch reset context", () => {
	const a = evaluate(
		`
function m1(){
    throw 'error'
}
function m2(){
    m1.call('m1');
    
}
function m3(){
    try {
        m2.call('m2');
    } catch(e) {
      return this;
    }
}

m3.call('m3')
  `
	);
	deepEqual(a, "m3");
});

test("try-catch value returns -1", () => {
	const a = evaluate(`
        45;
        try {
            throw 'error'
        } catch(e){}
    `);
	expect(a).toEqual(undefined);
});

test("try-catch returns sequence -1", () => {
	const a = evaluate(`
        function test(){
            try {
                throw 1
            } catch(e){
                return 2
            }
        }
        test();
    `);

	expect(a).toEqual(2);
});

test("try-catch returns sequence -2", () => {
	const a = evaluate(`
        function test(){
            try {
                throw 1
            } catch(e){
                return 2
            } finally {
                return 3
            }
        }
        test();
    `);

	expect(a).toEqual(3);
});

test("try-catch returns sequence -3", () => {
	const a = evaluate(`
        function test(){
            try {
                return 1
            } catch(e){
                return 2
            } finally {
                return 3
            }
        }
        test();
    `);

	expect(a).toEqual(3);
});

test("try-catch returns sequence -4", () => {
	const a = evaluate(`
        function test(){
            try {
                return 1
            } catch(e){
                return 2
            }
        }
        test();
    `);

	expect(a).toEqual(1);
});

test("finally runs before an uncaught exception propagates, including falsy values", () => {
	const log = evaluate(`
		var log = [];
		try {
			try { throw 0; } finally { log.push("finally"); }
		} catch (outer) { log.push(outer); }
		try {
			try { throw 1; } catch (inner) { throw false; } finally { log.push("again"); }
		} catch (outer) { log.push(outer); }
		log;
	`);
	deepEqual(log, ["finally", 0, "again", false]);
});

test("normal finally preserves loop control from try and catch", () => {
	const log = evaluate(`
		var log = "";
		for (var i = 0; i < 3; i++) {
			try {
				if (i === 1) break;
				throw i;
			} catch (e) {
				log += e;
				continue;
			} finally {
				log += "f";
			}
			log += "unexpected";
		}
		log;
	`);
	deepEqual(log, "0ff");
});

test("an abrupt finally overrides a pending throw or return", () => {
	deepEqual(evaluate(`
		function f() {
			try { throw 1; } catch (e) { throw 2; } finally { return 3; }
		}
		f();
	`), 3);
	deepEqual(evaluate(`
		function f() {
			try { return 1; } finally { throw 0; }
		}
		try { f(); } catch (e) { e; }
	`), 0);
});

test("catch param is kept by closures", () => {
	const r = evaluate(`
var fns = [];
for (var i = 0; i < 2; i++) {
  try {
    throw i;
  } catch (e) {
    fns.push(function () { return e; });
    fns.push(function () { return e += 10; });
  }
}
[fns[0](), fns[2](), fns[1](), fns[0](), fns[2](), typeof e];
`);

	deepEqual(r, [0, 1, 10, 10, 1, "undefined"]);
});

test("catch param does not change an outer variable", () => {
	const r = evaluate(`
var e = "outer", result = [];
try {
  try {
    throw 1;
  } catch (e) {
    e = 2;
    result.push(e);
    throw 3;
  }
} catch (x) {
  result.push(x, e);
}
function f(e) {
  for (;;) {
    try {
      throw 4;
    } catch (e) {
      break;
    }
  }
  return e;
}
result.push(f(5), e);
result;
`);

	deepEqual(r, [2, 3, "outer", 5, "outer"]);
});

test("declarations in a catch block", () => {
	const r = evaluate(`
(function () {
  try {
    throw 1;
  } catch (e) {
    var b = f();
    var e = 2;
    var a = f();
    function f() { return e; }
  }
  return [b, a, e, typeof f];
})();
`);

	deepEqual(r, [1, 2, undefined, "function"]);
});
