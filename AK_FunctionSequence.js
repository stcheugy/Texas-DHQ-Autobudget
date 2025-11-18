//@ts-check
//====AK FUNCTION SEQUENCE====

/** @returns {boolean}*/function isPDRMode() { return getActiveBox().boxName === "pdrBox"; }
/** @returns {totalNames[]}*/function getTotalNames() { return ["icTotal", "imTotal", "geTotal", "meTotal"]; }
/** @returns {number}*/function geticTotalAmount() { return floatizer(getCurrentTotal(getLines("icTotal"))); }

/**
 * @param {boxName} boxArg 
 * @returns {number}
 */
function runInputs(boxArg) {
  log("runInputs SubFunction Begins", boxArg);
  var meta = getBoxMeta();
  var total = 1;

  for (var b = 0; b < getboxConfigs(boxArg).count; b++) {
    var field = getFieldCache(meta.input.name + "." + b);
    if (field == null) continue;
    var value = field.value === "" ? 1 : floatizer(field.value);
    total = total * value || 1;
  }

  // If all blank/zero, return 0
  if (total === 1) return 0;
  return Math.round(total);
}

/**
 * SIMPLIFIED - Just sum the fields
 * @param {totalConfig} line
 * @returns {total}
 */
function runLines(line) {
  var subTotal = 0;
  for (var l = 0; l < line.line.count; l++) {
    var field = getFieldCache(line.line.name + "." + l);
    if (field) subTotal += floatizer(field.value) || 0;
  }
  return Math.round(subTotal);
}

/**
 * @param {totalConfig} config 
 * @returns {total}
 */
function inputMode(config) {
  var box = getActiveBox();

  if (config.name === "icTotal" && (hasActiveBox() && box.boxName !== "None")) {
    return Math.round(floatizer(runInputs(box.boxName)));
  }
  return Math.round(floatizer(runLines(config)));
}
/**
 * @param {{[totalNames:string]: number}} pair
 * @param {totalNames} name */
function sanitizeTotalClosure(pair, name) {
  /**@type {{[p:string]:number}} */
  var clone = {};
  for (var p in pair) {
    if (/** @type {keyof totalPairs} */(p) === /**@type {totalNames}*/(name)) continue;
    clone[p] = /**@type {number}}*/(pair[p]);
  }
  return clone
}
/**
 * Creates a closure for managing total field values
 *  Closure function that handles total operations
 */
function makeTotalClosures() {
  /** @type {{[totalNames:string]: number}} */
  var pairs = {};

  /**
   * @param {totalClosureAction} action - Action object with type and value
   * @returns {function (totalClosureAction): number | totalPairs | boolean} - Returns boolean for set/reset, object for get
   */
  return function (action) {
    var fieldName = /** @type {totalNames} */(action.action);
    if (action.action === "reset") {
      /**@type {totalPairs}*/
      pairs = {};
      // @ts-ignore
      return true;
    }

    // @ts-ignore
    if (action.action === "get") return pairs;
    if (action.value === "complete") pairs = sanitizeTotalClosure(pairs, action.action);
    /** @type {{[totalNames:string]: number}} */
    if (!(fieldName in pairs)) pairs[fieldName] = 0;
    pairs[fieldName] = floatizer(action.value);
    // @ts-ignore
    return /**@type {number}*/(pairs[fieldName]);
  };
}

/**
 * Closure instance for managing total field values
 * @type {function(totalClosureAction): boolean | totalPairs}
 */
// @ts-ignore
var totalClosure = makeTotalClosures();
(function () {
  activateAllGuards("Off");
  getFieldCache("clear");
  activateNegGuard("icTotal", "reset");
  totalBuffer.check("reset");
  totalClosure({ action: "reset", value: null })
  //@ts-ignore
  console.println(["All Guards Deactivated...", "Field Cache Cleared...", "Negative Guard Reset...", "New Buffers Loaded...", "Total Closure Reset...", "Reset Complete."].join("\n"));
})();

/**
 * Retrieves current total value for a given line configuration
 * @param {totalConfig} lineConfig - Line configuration object
 * @returns {number} - Current total value for the specified line
 */
function getCurrentTotal(lineConfig) {
  var totals = /** @type {totalPairs} */(totalClosure({ action: "get", value: null }));
  var current = totals[lineConfig.name] || getLineCache(lineConfig.name).total;
  log(lineConfig.name + " Called and Was Given Current Total", floatizer(current));
  return floatizer(current);
}
/** 
 * @param {number} currentTotal 
 * @param {number} total
 * @param {totalConfig} lineConfig 
 */
function crossingZero(currentTotal, total, lineConfig) {
  if (!lineConfig.canDeobligate || total === 0 || (lineConfig.name !== "icTotal" && lineConfig.name !== "geTotal")) return false;
  var fieldName = lineConfig.name;
  // Handle deobligation ONLY when crossing zero boundary
  var wasNegative = currentTotal < 0;
  var isNegative = total < 0;
  var isPositive = total > 0;
  var crossingToNegative = !wasNegative && isNegative;
  var crossingToPositive = wasNegative && (!isNegative || isPositive);

  var c = [];
  var keys = getGuardKeys();
  for (var k = 0; k < keys.length; k++) c.push(isGuardActive(keys[k]) ? "On" : "Off");
  activateAllGuards("On");

  // Entering deobligation mode
  if (crossingToNegative && lineConfig.canDeobligate) {
    activateNegGuard((/**@type {"icTotal"|"geTotal"}*/(fieldName)), "On");
    var negValues = makeNegFeeObj(total);
    setLineCache(lineConfig.name, [total, 0, 0, negValues.grand]);
    setFieldValues(generateNameValueObj(lineConfig.tentwoGrand, negValues));

    deobligationMode(total, lineConfig);
    activateNegGuard(fieldName,"Off");
    for (k = 0; k < keys.length; k++) activateGuards(keys[k], c[k]);
    bufferComplete(fieldName);
    return true;
  }

  // Exiting deobligation mode
  if (crossingToPositive && lineConfig.canDeobligate) {
    removeDeobligation(lineConfig, total);
    bufferComplete(fieldName);
    var name = ["icTotal", "geTotal"];
    activateNegGuard(lineConfig.name,"Off");
    for (k = 0; k < keys.length; k++) activateGuards(keys[k], c[k]);
    return false;
  }
  for (k = 0; k < keys.length; k++) activateGuards(keys[k], c[k]);
  bufferComplete(fieldName);
  return false;
}
/**
 * @param {totalConfig} lineConfig
 * @param {number} currentValue
 * @returns {number}
 */
function functionSequence(lineConfig, currentValue) {
  var fieldName = lineConfig.name;

  // Only block if THIS field is already processing
  if (totalBuffer.isInBuffer(fieldName)) {
    return log(fieldName + " Already in buffer. BLOCKED! Returning Current Total", getCurrentTotal(lineConfig) || 0);

  }

  if (!checkTotalBuffer(fieldName)) {
    return log(fieldName + " Cannot enter buffer (full or processing). Returning current", getCurrentTotal(lineConfig) || 0);
  }

  log("Function Sequence Begins With " + fieldName, currentValue);
  var currentTotal = getCurrentTotal(lineConfig);
  var total = floatizer(inputMode(lineConfig)) || 0;

  log(lineConfig.name + "'s Current Value Has Updated from " + currentTotal + " to " + total, totalClosure({ action: lineConfig.name, value: total }));
  if (lineConfig.key === "mm" || (hasActiveBox() && !getActiveBox().canDeobligate)) total = Math.max(0, total);
  // Check if we're crossing zero boundaries

  if (crossingZero(currentTotal, total, lineConfig)) {
    bufferComplete(fieldName);
    return Math.round(floatizer(total)) || 0;
  }

  // Normal processing (positive values or staying negative)
  var values = valueHandler(lineConfig, total);
  setFieldValues(generateNameValueObj(lineConfig.tentwoGrand, values));
  setLineCache(lineConfig.name, [total, values.fee1, values.fee2, values.grand]);

  var mm = (lineConfig.key === "mm" && getCurrentTotal(getLines("imTotal")) === 0 && getCurrentTotal(getLines("meTotal")) === 0);

  var g = isGuardActive("validate") ? "On" : "Off";
  activateGuards("validate", "Off");
  var validation = validateTotals(generateValidationArg("passive"), lineConfig);
  setValidation(validation, lineConfig.key);
  log("Validation Cache Set with Message, " + validation.msg,setValidationCache(validation));
  activateGuards("validate", g);

  bufferComplete(fieldName);
  log("Returned Total", total);
  return total || 0;
}
/**
 * @param {"icTotal"} fieldName
 * @param {number} currentValue
 * @returns {number}
 */
function processIC(fieldName, currentValue) {
  var lineConfig = getLines("icTotal");
  var current = getCurrentTotal(lineConfig);

  // If already in negative mode, return cached value
  if (isNegGuardActive(/**@type {"icTotal"}*/(fieldName))) {
    activateNegGuard(fieldName,"Off");
    bufferComplete(fieldName);
    return current || 0;
  }
  // Quick exit if already processing
  if (totalBuffer.isInBuffer(fieldName)) {
    bufferComplete(fieldName);
    log(fieldName + " Blocked, returning current Total", current);
    return current || 0;
  }

  activateMultiGuards(getGuardKeys().slice(1), "On");
  var total = functionSequence(lineConfig, currentValue);

  // Handle negative
  if (total < 0) {
    activateAllGuards("On");
    deobligationMode(total, lineConfig);
    activateAllGuards("Off");
    bufferComplete(fieldName);
    activateNegGuard("icTotal", "Off");
    return Math.round(floatizer(total)) || 0;
  }

  bufferComplete(fieldName);
  activateAllGuards("Off");
  totalClosure({action:fieldName, value:"reset"});
  return Math.round(floatizer(total)) || 0;
}

/**
 * @param {"imTotal"} fieldName
 * @param {number} currentValue
 * @returns {number}
 */
function processIM(fieldName, currentValue) {
  var lineConfig = getLines(fieldName);

  // Quick exit if already processing
  if (totalBuffer.isInBuffer(fieldName)) {
    bufferComplete(fieldName);
    return log(fieldName + " Blocked, returning current Total", getCurrentTotal(lineConfig));

  }

  activateMultiGuards(getGuardKeys().slice(1), "On");
  var total = functionSequence(lineConfig, currentValue);

  bufferComplete(fieldName);
  activateAllGuards("Off");
  totalClosure({action:fieldName, value:"reset"});
  return Math.max(0, total);
}

/**
 * @param {"geTotal"} fieldName
 * @param {number} currentValue
 * @returns {number}
 */
function processGE(fieldName, currentValue) {
  var lineConfig = getLines("geTotal");
  var current = getCurrentTotal(lineConfig);

  // If already in negative mode, return current
  if (isNegGuardActive(/**@type {"geTotal"}*/(fieldName))) {
    activateNegGuard(fieldName,"Off");
    bufferComplete(fieldName);
    return current || 0;
  }
  if (totalBuffer.isInBuffer(fieldName)) {
    bufferComplete(fieldName);
    log(fieldName + " Blocked, returning current Total", current);
    return current || 0;
  }

  activateMultiGuards(getGuardKeys().slice(1), "On");
  bufferComplete(fieldName);
  var total = functionSequence(lineConfig, currentValue);

  // Handle negative
  if (total < 0) {
    activateAllGuards("On");
    deobligationMode(total, lineConfig);
    totalBuffer.check("reset");
    activateAllGuards("Off");
    activateNegGuard(fieldName, "Off");
    return Math.round(floatizer(total)) || 0;
  } else if (total > 0 && evaluateFieldValues()) calculateSalary();

  bufferComplete(fieldName);
  activateAllGuards("Off");
  totalClosure({action:fieldName, value:"reset"});
  return Math.round(floatizer(total)) || 0;
}

/**
 * @param {"meTotal"} fieldName
 * @param {number} currentValue
 * @returns {number}
 */
function processME(fieldName, currentValue) {

  var lineConfig = getLines("meTotal");
  var current = getCurrentTotal(lineConfig);
  // Quick exit if already processing
  if (totalBuffer.isInBuffer(fieldName)) {
    bufferComplete(fieldName);
    return log(fieldName + " Buffer blocked, returning current", current);
  }

  activateMultiGuards(getGuardKeys().slice(1), "On");
  var total = functionSequence(lineConfig, currentValue);

  if (total > 0 && evaluateFieldValues()) calculateSalary();

  if (total === 0 && getZeroStatus()) {
    var v = isGuardActive("validate") ? "On" : "Off";
    activateGuards("validate", "Off");
    var valid = handleQuickValidation(generateValidationArg("zero"));
    setValidation(valid, "all");
    activateGuards("validate", v);
  }

  bufferComplete(fieldName);
  activateAllGuards("Off");
  totalClosure({action:fieldName, value:"reset"});
  return Math.max(0, total);
}
