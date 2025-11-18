
//@ts-check
//====AD CACHE MONEY====
/** @param {string} base @returns {cacheHandlerReturns} */
function getCache(base) {
  var field = getFieldCache(base + "Cache");
  if (field == null) return null
  var s = String(field.value || ["", ""].join("***"));
  return s ? s.split("***") : [];   // [] is a nice empty sentinel
}

/** @param {string} base @param {any[]} arr  @returns {true | null} */
function setCache(base, arr) {
  var field = getFieldCache(base + "Cache");
  if (field == null) return null;
  field.value = arr.join("***");
  return true;
}
// LINE CACHE
/**
 * 
 * @param {totalNames} line 
 * @returns {{total: number, fee1: number, fee2: number, grand: number}}
 */
function getLineCache(line) {
  var lineCache = getCache(line);
  if (lineCache == null) return { total: 0, fee1: 0, fee2: 0, grand: 0, };

  return {
    total: floatizer(lineCache[0]),
    fee1: floatizer(lineCache[1]),
    fee2: floatizer(lineCache[2]),
    grand: floatizer(lineCache[3]),
  }
}

/**
 * 
 * @returns {string}
 */
function getBoxCache() {
  var cached = getCache("box");
  if (cached == null || cached[1] === "Off") return "None";
  return cached[0];
}
/**
 * 
 * @param {string} boxName
 * @param {"Yes" | "Off"} check
 * @returns {boolean | null}
 */
function setBoxCache(boxName, check) {
  if (!arrayIncludes(getAllBoxNames(), boxName)) return setCache("box", ["None", "Off"]);
  return setCache("box", [(check === "Off" ? "None" : boxName), check]);
}
/**@param {totalNames}line */
function findTotalArray(line) {
  var config = getLines(line);
  var fees = getFeeParams();
  var names = config.tentwoGrand;
  /** @type {valueObj}*/
  var obj = {
    fee1: 0,
    fee2: 0,
    grand: 0
  }
  for (var n in names) {
    var name = names[/**@type {keyof tentwoGrand}*/(n)];
    var field = getFieldCache(name);
    if (field == null || name === "skip") continue;
    obj[/**@type {keyof tentwoGrand}*/(n)] = floatizer(field.value);
  }
  if (obj.grand < 0) return [obj.grand, 0, 0, obj.grand];
  return [Math.abs((obj.fee1 + obj.fee2) - obj.grand), obj.grand];
}
/**
 * 
 * @param {totalNames} line
 * @param {[number,number,number,number]} total
 * @returns {true | null}
 */
function setLineCache(line, total) {
  var config = getLines(line);
  if (line == null || total == null || config == null) return setCache(line, findTotalArray(line));
  if (total.length <= 2) {
    var params = !getActiveBox().hasFees ? { ten: 0, two: 0 } : { ten: getFeeParams().ten, two: getFeeParams().two };
    var array = config.type === "income" ? [total[0], (params.ten + params.two), -1, total[total.length - 1]] : [total[0], (total[0] * params.ten), (total[0] * params.two), total[total.length - 1]];
    return setCache(line, [total[0], array]);
  }
  return setCache(line, total);
}
//VALIDATION CACHE
/**
 * @returns {validation}
 */
function getValidationDefaultObj() {
  return {
    msg: vr().messages.idle.join(" "),
    fill: states().idle.fill,
    text: states().idle.text,
    code: "idle"
  }
}
/**
 * 
 * @returns {any[]}
 */
function getValidationDefault() { return ["Budget Validator is Idle...", ["RGB", 1.00, 1.00, 1.00], ["RGB", 0.00, 0.00, 0.00],]; }
/**
 * 
 * @returns {validation}
 */
function getValidCache() {
  var cache = getCache("valid");
  if (cache == null) return getValidationDefaultObj();
  var color = states()[/** @type {stateKey}*/(cache[1])];
  return {
    msg: cache[0],
    fill: color.fill,
    text: color.text,
    code: cache[1]
  }
}
/**
 * 
 * @param {validation} result 
 * @returns {true | null}
 */
function setValidationCache(result) {
  if (result == null) return null;
  return setCache("valid", [result.msg, result.code]);
}

//SALARY CACHE
/** @returns {{staff: number, flipKey: flipKey}} */
function getSalaryCache() {
  var cache = getCache("calculator");
  var arr = cache == null ? [0, "off"] : cache;
  return {
    staff: floatizer(arr[0]),
    flipKey: arr[1]
  };
}
/**
 * 
 * @param {{staff: number, flipKey: flipKey}} obj 
 * @returns 
 */
function setSalaryCache(obj) {
  if (!obj) return false;
  return setCache("calculator", [obj.staff, obj.flipKey]);
}
