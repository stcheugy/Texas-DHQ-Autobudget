
//@ts-check
//====AC UTILITY FORMAT====
//TRUE UTILITY
/**
 * 
 * @param {colorSwatch} fill
 * @returns {stateKey | null} 
 */
function findColorCode(fill) {
  var keys = getStateKeys();
  var colors = /** @type {globalStates}*/(vr().states);
  for (var k = 0; k < keys.length; k++) {
    var key = /** @type {stateKey}*/ (keys[k]);
    var color = colors[key].fill;
    var isMatch = true;
    for (var a = 1; a < fill.length; a++) {
      if (/**@type {colorSwatch}*/(fill)[a] !== color[a]) {
        isMatch = false;
        break;
      }
    }
    if (isMatch === true) return /** @type {stateKey}*/(key);
  }
  return null;
}
/**
 * 
 * @param {string} fieldName 
 * @param {any} nextValue 
 * @returns {boolean}
 */
function setValueIfChanged(fieldName, nextValue) {
  var f = getFieldCache(fieldName);
  if (!f) return false;
  if (f.value == nextValue) return false;
  f.value = nextValue;
  return true;
}
/** 
 * @param {validation} valid 
 * @param {"cg" | "mm" | "all"} key
 * 
*/
function setValidation(valid, key) {
  var validator = getFieldCache("validator");

  var gfColor = getColorForStatus(/**@type {stateKey}*/(valid.code)) || states().idle;
  log("Grand Field Names and Colors Set", [valid.code, key].join(" "));
  if (arrayIncludes(["deobligation", "balance", "unbalance", "idle"], valid.code)) setGrandTotalFieldColors(gfColor, key);

  if (validator == null || evaluateValid(valid)) return false;

  log("Validation Set with", valid.msg);
  validator.value = valid.msg;
  validator.fillColor = valid.fill;
  validator.textColor = valid.text;
  return true;
}
/** 
 * @param {string} arg
 * @returns {actionArg} 
 */
function generateValidationArg(arg) {
  switch (arg) {
    case "deobligate": return { action: "deobligate", value: geticTotalAmount() };
    case "negError": return { action: "isNegError", value: null }
    case "pdrBox": return { action: "pdrBox", value: geticTotalAmount() };
    case "box": return { action: "box", value: findBoxes() };
    case "zero": return { action: "zero", value: getZeroStatus() };
    case "passive":
    default: return { action: "passive", value: true };
  }
}
/**
 * 
 * @param {string} base 
 * @param {number} end 
 * @param {string | false} delimiter 
 * @param {number | false} start 
 * @returns {string[]}
 */
function generateFieldNameArrays(base, end, delimiter, start) {
  var fieldNameArray = [];
  if (base == null) return [""];

  delimiter === false ? delimiter = "." : delimiter;
  start === false ? start = 0 : floatizer(start) || 0;

  for (var f = start; f < end; f++) {
    fieldNameArray.push([base, delimiter, f].join(""));
  }
  return fieldNameArray;
}

/**
 * @param {any} val
 * @return {number}
 */
function floatizer(val) {
  if (val == null) return 0;
  if (typeof val === "number") return isNaN(val) ? 0 : val;
  if (typeof val === "string") {
    var match = val.match(/^[-+]?\d*\.?\d+/);
    return match ? parseFloat(match[0]) : 0;
  }
  return 0;
}
/**
 * 
 * @param {any[]} array 
 * @param {any} arg 
 * @returns {number}
 */
function getIndex(array, arg) {
  for (var a = 0; a < array.length; a++) {
    if (array[a] === arg) return a;
  }
  return -1;
}

// //GUARD FLAGS
//@ts-ignore
/** @returns {guardKeys} */ function getGuardKeys() { return ["seq", "box", "calc", "staff", "result", "validate"].slice(0); }
/**
 * Guard manager for Acrobat JS Usage:
 *  - activateGuards("seq","On") => guardManager("seq","On");          // SET "seq" => {"On"}  (acquire)
 *  - activateGuards("seq", "Off") => guardManager("seq","Off");   // SET "seq" => {"Off"} (release)
 *  - isGuardActive("seq") => guardManager("isActive"); // READONLY cloneGuardNames("seq") => arrayIncludes(guardNames[],"seq"); {boolean} // check if "seq" is active
 *  - activateAllGuards("On"/"Off") => getGuardKeys().forEach(function(g)) => activateGuards(getGuardKeys()[g],"On"/"Off"); //SET {"On"/"Off"} (acquire/release)
 *  - actviateMultiGuards(guardKeys[],"On"/"Off") => getGuardKeys().forEach(function(g)) => activateGuards(getGuardKeys()[g],"On"/"Off"); //SET {"On"/"Off"} (acquire/release)
 */
/**
 * @returns {any}
 */
function guardManager() {
  /** @type {{ [key: string]: "On"|"Off" }} */
  var state = {};
  /** @type {Array<"seq"|"box"|"calc"|"staff"|"result"|"validate" | "">} */
  var active = [];
  /** @param {guardName | "isActive"} guard, @param {"On" | "Off" | "reset"} status */
  return function (guard, status) {
    if (guard === "isActive") return active.slice(0);
    if (status === "reset") { state = {}; active = []; return; }

    if (status === "Off") {
      if (state[guard] === "On") {
        state[guard] = "Off";
        var i = getIndex(active, guard);
        if (i >= 0) active.splice(i, 1);
      }
      return "Off";
    }

    // status === "On"
    if (state[guard] !== "On") {
      state[guard] = "On";
      if (!arrayIncludes(active, guard)) active.push(guard);
    }
    return "On";
  }
}
function negManager() {
  /** @type {{[fieldName:string]: "On" | "Off"}} */
  var negKeys = {};
  /** @type {Array<"icTotal" |"geTotal" | "">} */
  var stack = [];
  /**
   * @param {"On" | "Off" | "reset" | "isActive"} status
   * @param {"icTotal" |"geTotal"} fieldName
   * @returns {boolean | null}
   */
  return function (fieldName, status) {
    if (status === "reset") {
      negKeys = {};
      stack = [];
      return true;
    }
    if (status === "isActive") return arrayIncludes(stack.slice(0), fieldName);
    if ((fieldName in negKeys) && status === "On") {
      negKeys[fieldName] = "On";
      stack.push(fieldName);
      return true;
    }
    if (arrayIncludes(stack, fieldName)) stack[getIndex(stack, fieldName)] = "";
    negKeys[fieldName] = "Off";
    return false;
  }
}

var activateNegGuard = negManager();

/** 
 * @param {"icTotal" | "geTotal"} name 
 * @returns {boolean}
 */
function isNegGuardActive(name) {
  return log(name + " Neg Guard is Active",/*** @type {boolean} */(activateNegGuard(name, "isActive")) || false);

}
/** 
 * @param {totalNames | guardName | "neg1" | "neg2"} name
 * @returns {boolean | null} 
 */
function isGuardActive(name) {
  if (!arrayIncludes(getGuardKeys(), name)) return null;
  return arrayIncludes(activateGuards("isActive"), name);
}
var activateGuards = /** @returns {"On" | "Off" | null}*/ guardManager();

/**
 * @param {"On" | "Off"} status
 * @returns {boolean | null}
 */
function activateAllGuards(status) {
  if (status !== "On" && status !== "Off") return null;
  var guards = getGuardKeys().slice(0);
  for (var g = 0; g < guards.length; g++) activateGuards(guards[g], status);
  return true;
}
/**
 * @param {(guardName | totalNames)[]} arr
 * @param {"On" | "Off"} status
 */
function activateMultiGuards(arr, status) {
  var keys = getGuardKeys().slice(0);
  for (var a = 0; a < arr.length; a++) activateGuards(keys[a], status);
}

/** @param {BufferName} fieldName */
function bufferComplete(fieldName) {
  return log(fieldName + " Has Completed the Buffer", totalBuffer.complete(fieldName));
}
/** field names (derived from pairs) */
function getGrandTotalNames() {
  var p = { cg: vr().keyPairs.cg.fields, mm: vr().keyPairs.mm.fields };
  return [p.cg[0], p.cg[1], p.mm[0], p.mm[1]];
}
/** 
 * 
 * @param {colorDef} targetColor 
 * @param {"cg" | "mm" | "all"} validKey
 * 
*/
function setGrandTotalFieldColors(targetColor, validKey) {
  var g = isGuardActive("seq") ? "On" : "Off";
  activateGuards("seq", "On");
  var obj = {
    cg: ["icGrand", "geGrand"],
    mm: ["imGrand", "meGrand"],
    all: ["icGrand", "geGrand", "imGrand", "meGrand"]
  }
  var fieldNames = obj[validKey] || obj.cg;
  for (var f = 0; f < fieldNames.length; f++) {
    var field = getFieldCache(fieldNames[f]);
    var colorComp = field ? field.FillColor : states().idle;
    var textcomp = field ? field.textColor : states().idle;
    if (field && (targetColor.fill !== colorComp) && (targetColor.text !== textcomp)) {
      field.fillColor = targetColor.fill
      field.textColor = targetColor.text
    }
  }
  activateGuards("seq", g);
}

/**
 * @param {(guardName | totalNames)[]} arr
 * @param {"On" | "Off"} status
 */
function activateMultiGuards(arr, status) {
  var keys = getGuardKeys();
  for (var a = 0; a < arr.length; a++) {
    if (!arrayIncludes(keys, arr[a]) || (status !== "On" && status !== "Off")) continue;
    activateGuards(arr[a], status);
  }
}
/**
 * 
 * @param {any} val 
 * @returns {boolean}
 */
function isArray(val) {
  return !!val && typeof val.length === "number";
}
/**
 * 
 * @param {any[]} arr 
 * @returns {boolean}
 */
function evaluateEmptyArray(arr) {
  if (!arr || arr == null) return true;
  return arr.length === 0;
}
/**
 * @param {number} value 
 * @returns {string}
 */
function formatCurrency(value) {
  //@ts-ignore
  if (value < 0) return "(" + util.printf("$%,0.0f", floatizer(Math.abs(value))) + ")";
  //@ts-ignore
  return util.printf("$%,0.0f", floatizer(value));
}
/**
 * 
 * @param {tentwoGrand} nameObj
 * @param {valueObj} valueObj 
 * @returns {nameValueObject} 
 */
function generateNameValueObj(nameObj, valueObj) {
  /** @type {{[key: string]: {name: string, value: any}}} */
  var nvObj = {};
  for (var /** @type {{[nvFeeKeys:string]: nvFeeKeys}}*/n in nameObj) {
    var nv = { name: nameObj[/** @type {keyof tentwoGrand}*/(n)], value: valueObj[/**@type {keyof tentwoGrand}*/(n)] };
    nvObj[n] = nv;
  }
  return /** @type {nameValueObject}*/ (nvObj);
}
/** @returns {stateKeys} */
function getStateKeys() { return ["balance", "unbalance", "idle", "deobligation", "salary", "boxMode", "error"]; }

//GET UTILITY


/**
 * 
 * @returns {string[]}
 */
function getnonMonBoxNames() { return ["alotBox", "exBox", "gikBox"]; }
/**
 * 
 * @returns {boxName | "None"}
 */
function findBoxes() {
  var guardBox = isGuardActive("box") ? "On" : "Off";
  activateGuards("box", "On");

  var boxes = /** @returns {["pdrBox" | "alotBox" | "exBox" | "gikBox"]} */ getAllBoxNames();
  for (var b = 0; b < boxes.length; b++) {
    var field = getFieldCache(boxes[b]);
    if (field == null) continue;
    if (field.value === "Yes") { activateGuards("box", guardBox); return /**@type {boxName}*/(boxes[b]); }
  }
  activateGuards("box", guardBox);
  return "None";
}
/**
 * 
 * @param {Object} obj 
 * @returns {boolean}
 */
function evaluateEmptyObj(obj) {
  if (obj == null) return true;
  if (typeof obj !== "object") return false;
  for (var k in obj) if (!obj[/** @type {keyof obj}*/(k)]) return false;
  return true;
}
/**
 * 
 * @param {totalNames} arg 
 * @returns {"cg" | "mm" | null}
 */
function getValidKey(arg) {
  if (!arrayIncludes(getTotalNames(), arg)) return null;
  switch (arg) {
    case "imTotal":
    case "meTotal":
      return "mm";
    default: return "cg";
  }
}

/**
 * 
 * @returns {allFieldNames}
 */
function getAllFieldNames() {
  return {
    icTotal: { fee1: "sscash", fee2: "skip", grand: "icGrand" },
    imTotal: { fee1: "ssmatch", fee2: "skip", grand: "imGrand" },
    geTotal: { fee1: "grantss.0", fee2: "grantss.1", grand: "geGrand" },
    meTotal: { fee1: "matchss.0", fee2: "matchss.1", grand: "meGrand" }
  };
}
function getFieldValueKeys() {
  return ["fee1", "fee2", "grand"];
}
/**
 * @param {nameValueObject} nameValueObj
 * @returns {boolean}
 */
function setFieldValues(nameValueObj) {
  var msg = [];
  for (var n in nameValueObj) {
    var key = /** @type {keyof nameValueObject}*/(n);
    var nv = /**@type {nvfeeKeys | nvGrandKey} */(nameValueObj[key]);
    if (nv == null || nv.name === "skip") continue;
    var field = getFieldCache(nv.name);
    if (field) field.value = floatizer(nv.value);
  }
  return true;
}

/**
 * 
 * @param {number} quantity
 * @returns {string}
 */
function numberNotation(quantity) {
  var n = Math.floor(floatizer(quantity));
  if (n < 0) n = 0;

  var words = {
    0: "Zero", 1: "One", 2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six", 7: "Seven", 8: "Eight", 9: "Nine",
    10: "Ten", 11: "Eleven", 12: "Twelve", 13: "Thirteen", 14: "Fourteen", 15: "Fifteen", 16: "Sixteen",
    17: "Seventeen", 18: "Eighteen", 19: "Nineteen"
  };
  var tensWords = { 20: "Twenty", 30: "Thirty", 40: "Forty", 50: "Fifty", 60: "Sixty", 70: "Seventy", 80: "Eighty", 90: "Ninety" };

  //@ts-ignore
  if (n < 20) return words[n];

  var tens = Math.floor(n / 10) * 10;
  var ones = n % 10;
  //@ts-ignore

  return ones ? [tensWords[tens], "-", words[ones]].join("") : tensWords[tens];
}
/**
 * 
 * @returns {true}
 */
function resetFieldValues() {
  var g = [];
  var guardNames = getGuardKeys();
  for (var gn = 0; gn < guardNames.length; gn++) g.push(isGuardActive(guardNames[gn]) ? "On" : "Off");
  activateAllGuards("On");
  var totalNames = getTotalNames();
  for (var l = 0; l < totalNames.length; l++) {
    var config = getLines(totalNames[l]);

    for (var i = 0; i < config.line.count; i++) {
      var bfield = getFieldCache(config.line.name + "." + i);
      if (bfield) bfield.value = "";
    }
    for (var f in config.tentwoGrand) {
      var ffg = getFieldCache(/**@type {string}*/(config.tentwoGrand[/** @type {keyof tentwoGrand}*/(f)]));
      if (ffg) ffg.value = 0;
    }
    bufferComplete(totalNames[l])
  }
  return log("Field Values Reset Complete", true);
}
/**
 * 
 * @param {string} fieldName 
 * @param {validation} validation
 * @returns {boolean}
 */
function setCalcValidationIfChanged(fieldName, validation) {
  var f = getFieldCache(fieldName);
  if (f == null) return false;
  var sameMsg = JSON.stringify(f.value) === JSON.stringify(validation.msg)
  var sameFill = JSON.stringify(f.fillColor) === JSON.stringify(validation.fill);
  var sameText = JSON.stringify(f.textColor) === JSON.stringify(validation.text);
  if (sameFill && sameText && sameMsg) return false;
  f.value = validation.msg
  f.fillColor = validation.fill;
  f.textColor = validation.text;
  return true;
}
/** @returns {boxMode} */
function getActiveBox() {
  var names = [boxConfigs.alotBox.boxName, boxConfigs.exBox.boxName, boxConfigs.pdrBox.boxName, boxConfigs.gikBox.boxName];
  var g = isGuardActive("box");
  activateGuards("box", "On");
  for (var n = 0; n < names.length; n++) {
    var field = getFieldCache(names[n]);
    if (field && field.value === "Yes") {
      activateGuards("box", g ? "On" : "Off");
      return getboxConfigs(names[n]);
    }
  }
  activateGuards("box", g ? "On" : "Off");
  return getboxConfigs("None");
}
/** @returns {boolean}*/
function evaluateFieldValues() {
  var names = /** @type {salaryFeilds}*/ getSalaryFieldnames();
  var g = isGuardActive("seq");
  activateGuards("seq", "On");
  var found = false;
  for (var n in names) {
    var values = (names[/** @type {keyof salaryFeilds} */(n)])
    for (var v = 0; v < values.length; v++) {
      var field = getFieldCache(values[v]);
      if (field && field.value !== "") found = true;
    }
  }
  activateGuards("seq", g ? "On" : "Off");
  return found;
}
