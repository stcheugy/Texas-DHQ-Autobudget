
//@ts-check
//====AF GLOBAL MODES====
/**
 * 
 * @param {totalConfig} name 
 * @returns {boolean}
 */
function isDeobligated(name) {
  var g = isGuardActive("seq") ? "On" : "Off";
  activateGuards("seq", "On");
  var found = false;
  for (var i = 0; i < name.line.count; i++) {
    var fields = getFieldCache(name.line.name + "." + i);
    if (fields && floatizer(fields.value) < 0) found = true;
  }

  for (var t in name.tentwoGrand) {
    var fieldName = name.tentwoGrand[/**@type {keyof tentwoGrand}*/(t)];
    var field = getFieldCache(fieldName);
    if (field && floatizer(fields.value) < 0) found = true;
  }
  activateGuards("seq", g);
  return log(name.name + " is Currently Deobligated", found);
}
/**
 * 
 * @param {totalConfig} line 
 * @param {number} total
 * @returns {boolean}
 */
function removeDeobligation(line, total) {
  if (!isNegGuardActive(/**@type {"icTotal" | "geTotal"}*/(line.name)) || !line.canDeobligate || !arrayIncludes(["icTotal", "geTotal"], line.name)) return false;

  // Check if sibling is being processed
  if (totalBuffer.isInBuffer(line.negative.sibling)) {
    return false;  // Defer removal
  }

  var v = isGuardActive("validate") ? "On" : "Off";
  activateGuards("validate", "On")
  activateNegGuard(/**@type {"icTotal" | "geTotal"}*/(line.name), "Off");
  activateNegGuard(/**@type {"icTotal" | "geTotal"}*/(line.negative.sibling), "Off");

  // Lock all guards during field modifications
  var allGuards = getGuardKeys();
  var guardStates = [];
  for (var i = 0; i < allGuards.length; i++) {
    guardStates.push(isGuardActive(allGuards[i]) ? "On" : "Off");
    activateGuards(allGuards[i], "On");
  }

  var configs = [line, getLines(line.negative.sibling)];
  for (var c = 0; c < configs.length; c++) {
    var config = configs[c];
    var field = getFieldCache(config.negative.negField);
    if (field && (floatizer(field.value) < 0)) field.value = "";

    setFieldValues(generateNameValueObj(config.tentwoGrand, valueHandler(config, floatizer(total))));
  }

  setGrandTotalFieldColors(states().idle, line.key);

  var color = states().deobligation;
  var valid = { msg: "Removed Deobligation", fill: color.fill, text: color.text, code: "deobligation" };

  activateGuards("validate", "Off");
  setValidation(/** @type {validation}*/(valid), line.key);

  // Restore guards
  for (var i = 0; i < allGuards.length; i++) {
    activateGuards(allGuards[i], guardStates[i]);
  }

  return true;
}
/** @returns {valueObj}*/function getBlankCalculations() { return { fee1: 0, fee2: 0, grand: 0 } };
/**
 * @param {validation} valid
 * @returns {boolean | null}
 */
function forceValidation(valid) {
  var validator = getFieldCache("validator");
  if (valid == null) return null;
  if (evaluateValid(valid)) return false;
  if (validator) {
    validator.value = valid.msg;
    validator.fillColor = valid.fill;
    validator.textColor = valid.text;
  }

  return true;
}
/** @param {totalConfig} config @returns {boolean}*/
function clearSibling(config) {
  var end = (config.line.count - 1);
  var clear = false;
  for (var s = 0; s < end; s++) {
    var field = getFieldCache(config.line.name + "." + s);
    if (field == null) continue;
    field.value = "";
    clear = true;
  }
  return clear;
}
/**
 * 
 * @param {number} total 
 * @param {totalConfig} lineConfig 
 * @returns {number}
 */
function deobligationMode(total, lineConfig) {
  if (floatizer(total) >= 0 || !lineConfig.canDeobligate || isNegGuardActive(/** @type {"icTotal" | "geTotal"}*/(lineConfig.name))) return total;
  var keys = getGuardKeys();
  var cache = [];
  for (var k = 0; k < keys.length; k++) {
    cache.push(isGuardActive(keys[k]) ? "On" : "Off");
  }
  activateAllGuards("On");
  activateNegGuard(/** @type {"icTotal" | "geTotal"}*/(lineConfig.name), "On");
  activateNegGuard(/** @type {"icTotal" | "geTotal"}*/(lineConfig.negative.sibling), "On");

  var neg = floatizer(total);
  var sibConfig = getLines(lineConfig.negative.sibling);
  var siblingField = getFieldCache(sibConfig.negative.negField);
  var sibValue = siblingField ? floatizer(siblingField.value) : -1;
  if (siblingField && neg !== sibValue) siblingField.value = neg;
  log("Sister Sibling Cleared", clearSibling(sibConfig));

  var obj = generateNameValueObj(lineConfig.tentwoGrand, { fee1: 0, fee2: 0, grand: neg });
  log("Deobligation Mode Complete for " + lineConfig.name, setFieldValues(obj));
  setLineCache(lineConfig.name, [neg, 0, 0, neg]);


  var msg = msgs().neg.slice(0);
  msg[1] = "of " + formatCurrency(neg);
  if (getActiveBox().canDeobligate) {
    msg[0] = [getActiveBox().label, msg[0]].join(" and ");
  }
  var negColor = states().deobligation;
  var validation = {
    msg: msg.join(" "),
    fill: negColor.fill,
    text: negColor.text,
    code: "deobligation"
  };
  activateGuards("validate", "Off");
  log("Deobligation Mode Validation Set", setValidation(/**@type {validation}*/(validation), "cg"));
  setGrandTotalFieldColors(negColor, lineConfig.key);
  for (k = 0; k < keys.length; k++) activateGuards(keys[k], cache[k]);
  activateNegGuard(/** @type {"icTotal" | "geTotal"}*/(lineConfig.name), "Off");
  activateNegGuard(/** @type {"icTotal" | "geTotal"}*/(lineConfig.negative.sibling), "Off");
  return neg;
}
/**
 * 
 * @returns {boolean}
 */
function getNegStatus() {
  var s = isGuardActive("seq") === true ? "On" : "Off";
  activateGuards("seq", "On");
  var fieldNames = getTotalNames();
  for (var st = 0; st < fieldNames.length; st++) {
    var line = getLineCache(fieldNames[st]).total;
    if (line < 0) { activateGuards("seq", s); return true; }
  }
  activateGuards("seq", s);
  return false;
}
function resetFieldColors() {
  setGrandTotalFieldColors(states().idle, "all");
}
/**
 * 
 * @returns {boolean}
 */
function getZeroStatus() {
  var s = isGuardActive("seq") === true ? "On" : "Off";
  activateGuards("seq", "On");
  var fieldNames = getTotalNames();
  for (var st = 0; st < fieldNames.length; st++) {
    var cache = getLineCache(fieldNames[st]).total;
    if (cache !== 0) { activateGuards("seq", s); return false; }
  }
  activateGuards("seq", s);
  return true;
}
