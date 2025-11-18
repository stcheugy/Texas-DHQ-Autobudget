
//@ts-check
//====AE BOX TOGGLE====
/** @returns {allBoxNames} */
function getAllBoxNames() { return ["pdrBox", "gikBox", "alotBox", "exBox"]; }
/**
 * 
 * @param {string} boxName 
 * @returns {boolean}
 */
function isValidBoxName(boxName) { return arrayIncludes(getAllBoxNames(), boxName); }
/**
 * @param {boxMode} config
 * @param {showOrHideFields} meta
 * @returns {boolean}
 */
function setBoxFieldVisibility(config, meta) {
  var groups = [meta.input, meta.text];
  for (var g = 0; g < groups.length; g++) {
    var group = groups[g];
    for (var i = 0; i < config.count; i++) {
      var field = getFieldCache(group.name + "." + i);
      if (field) field.display = config.hideFields ? 1 : 0;
    }
  }
  return true;
}

/**
 * 
 * @param {boxMode} config 
 * @param {showOrHideFields} meta
 * @returns {boolean}
 */
function setBoxFieldValues(config, meta) {
  var fieldText = config.fieldText;
  for (var f = 0; f < config.count; f++) {
    var field = getFieldCache(meta.text.name + "." + f);
    if (field) field.value = fieldText[f];
  }
  return true;
}
/**
 * @param {boxMode} config
 * @returns {true}
 */
function clearAllBoxFields(config) {
  var meta = getBoxMeta();
  for (var b = 0; b < meta.max; b++) {
    var inputField = getFieldCache(meta.input.name + "." + b);
    var textField = getFieldCache(meta.text.name + "." + b);
    if (inputField) {
      inputField.value !== "" ? inputField.value = "" : "";
      inputField.display = b < config.count ? 0 : 1;
    }
    if (textField) {
      textField.value !== "" ? textField.value = "" : "";
      textField.display = b < config.count ? 0 : 1;
    }
  }
  return true;
}
/**
 * 
 * @param {boxMode} config
 * @returns {true}
 */
function turnOffOtherBoxes(config) {
  if (config.boxName == "None") return clearAllBoxFields(config);

  var boxNames = getAllBoxNames();
  for (var b = 0; b < boxNames.length; b++) {
    if (boxNames[b] === config.boxName) continue;
    var boxField = getFieldCache(boxNames[b]);
    if (boxField && boxField.value === "Yes") boxField.value = "Off";
  }
  if (getBoxCache() !== config.boxName) {
    clearAllBoxFields(config);
  }
  return true;
}
/**
 * 
 * @param {boxMode} config
 * @param {showOrHideFields} meta
 * @returns {boolean}
 */
function updateCashFields(config, meta) {
  var viz = config.hideCashFields ? 1 : 0;
  for (var i = 0; i < meta.inCash.end; i++) {
    var name = meta.inCash.name + "." + i;
    var field = getFieldCache(name);
    if (!field) continue;
    setValueIfChanged(name, "");
    field.display = viz;
  }
  setValueIfChanged("icTotal", 0);
  setLineCache("icTotal", [0, 0, 0, 0]);
  return setFieldValues(generateNameValueObj(
    /** @type {tentwoGrand}*/(getLines("icTotal").tentwoGrand),
    getFeeParams().obj));
}
/**
 * 
 * @param {boolean} check 
 * @param {boxMode} config
 * @return {validation}
 */
function validateBoxState(check, config) {
  var boxMsg = !check ? getBoxValidationMessages(/**@type {boxName}*/("None")) :  /** @type {validationBoxConfig}*/(getBoxValidationMessages(/**@type {boxName}*/(config.boxName)));
  var color = states().boxMode;
  var validation = { msg: boxMsg.preValidationMsg, fill: color.fill, text: color.text, code: /**@type {stateKey}*/("boxMode") };
  setBoxValidation(/**@type {validation}*/(validation));
  return validation;
}
function hasActiveBox() {
  var boxes = getAllBoxNames();
  for (var b = 0; b < boxes.length; b++) {
    var field = getFieldCache(boxes[b]);
    if (field && field.value === "Yes") return true;
  }
  return false;
}
/** @param {validation} valid @returns {boolean} */
function setBoxValidation(valid) {
  var validator = getFieldCache("validator");
  if (validator == null || valid == null) return false;

  validator.value = valid.msg;
  validator.fillColor = valid.fill;
  validator.textColor = valid.text;
  return true;
}

/**
 * 
 * @param {boxName} boxName
 * @param {"Yes" | "Off"} checkValue
 * 
 */
function boxToggle(boxName, checkValue) {
  var check = checkValue === "Yes";
  if ((getBoxCache() === boxName && check)) return checkValue;
  log("Box Toggle Begins With " + boxName, checkValue);
  activateAllGuards("On");

  var config = check === false ? getboxConfigs("None") : getboxConfigs(boxName);
  if (getBoxCache() === config.boxName && checkValue === "Yes") return;
  var meta = getBoxMeta();

  log("Other Boxes Were Turned Off", /** @param {boxMode}*/ turnOffOtherBoxes(config));
  log("Box Field Visibility Set", setBoxFieldVisibility(config, meta));
  log("Set Box Toggle Cache For " + boxName, setBoxCache(boxName, checkValue));
  log("Box Field Default Values Set", setBoxFieldValues(config, meta));
  log("Cash Fields Have Been Updated", updateCashFields(config, meta));
  log("Reset All Fields", resetFieldValues());
  log("Box Field Validation Complete", setBoxValidation(/** @type {validation}*/(validateBoxState(check, config))));
  setGrandTotalFieldColors(states().idle, "all")
  activateAllGuards("Off");
  totalBuffer.check("reset");
}
