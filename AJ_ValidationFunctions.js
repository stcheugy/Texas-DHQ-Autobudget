//@ts-check
//====AJ VALIDATION FUNCTIONS====
/**
 * 
 * @returns {validation}
 */
function getValidation() {
  var g = isGuardActive("validate") ? "On" : "Off";
  activateGuards("validate", "On");
  var field = getFieldCache("validator");
  if (field == null) return getValidCache();
  var code = findColorCode(field.fillColor) || getValidCache().code;
  var color = states()[/**@type {stateKey} */(code)];
  activateGuards("validate", g);

  return {
    msg: field.value,
    fill: color.fill,
    text: color.text,
    code: code,
  }
}
/** 
 * @param {validation} valid 
 * 
*/
function evaluateValid(valid) {
  var cache = getValidation();
  var sameMsg = valid.msg === cache.msg;
  var sameFill = JSON.stringify(valid.fill) === JSON.stringify(cache.fill);
  var sameText = JSON.stringify(valid.text) === JSON.stringify(cache.text);
  return (sameMsg && sameFill && sameText);
}

/** Get validation pairs configuration */
function getValidationPairs() {
  return { cg: vpairs().cg.fields.slice(0), mm: vpairs().mm.fields.slice(0) }
}
/** Get validation pair keys */
function getValidPairKeys() {
  return { cg: vpairs().cg.key, mm: vpairs().mm.key };
}
/**@param {"cg" | "mm"} validKey @returns {{income: number, expense: number}}*/
function getCurrentPairTotals(validKey) {
  if (validKey === "mm") return { income: getCurrentTotal(getLines("imTotal")), expense: getCurrentTotal(getLines("meTotal")) };
  return { income: getCurrentTotal(getLines("icTotal")), expense: getCurrentTotal(getLines("geTotal")) }
}

/** Get budget validation messages */
function getBudgetMessages() {
  var msgs = /** @type {budgetMsg} */(vr().messages);
  return {
    cg: vpairs().cg.label,
    mm: vpairs().mm.label,
    idle: msgs.idle,
    balance: msgs.balance,
    unbalance: msgs.unbalance,
    neg: msgs.neg
  };
}

/** @param {boxName | "None"} box @returns {validationBoxConfig} */
function getBoxValidationMessages(box) {
  var msg = /** @type {boxMessages} */(vr().boxMessages);
  return /** @type {validationBoxConfig} */(msg[box] || { preValidationMsg: "Box Mode is Deactivated", validationHeadMsg: null });
}
/** @param {stateKey | "error"} status*/
function getColorForStatus(status) {
  var stat = vr().states;
  return stat[status] || stat.error;
}
/** 
 * @param {"cg" | "mm"} pairKey 
 * @param {string[]} fieldNames
*/
function validateFieldPair(pairKey, fieldNames) {
  var values = getCurrentPairTotals(pairKey);
  var v1 = floatizer(values.income) || 0;
  var v2 = floatizer(values.expense) || 0;

  return {
    pairKey: pairKey,
    values: [v1, v2],
    isEqual: (v1 === v2),
    isValid: true,
    isNeg: v1 < 0 || v2 < 0,
    isBox: hasActiveBox(),
    isZero: (v1 === 0 && v2 === 0)
  };
}

/** Validate both pairs */
function validateAllFieldPairs() {
  var keys = getValidPairKeys();
  var pairs = getValidationPairs();
  return {
    cg: validateFieldPair(keys.cg, pairs.cg),
    mm: validateFieldPair(keys.mm, pairs.mm)
  };
}
/**
 * @param {string} status
 * @param {validationPairResults} allResults
 * @returns {boolean | null}
 */
function getMergedStatus(status, allResults) {
  switch (status) {
    case "isNegError":
      var mmTotals = getCurrentPairTotals("mm");
      var cgTotals = getCurrentPairTotals("cg");
      var box = getActiveBox();

      // MM should never be negative
      var mmIsNeg = (mmTotals.expense < 0 || mmTotals.income < 0);

      // IC can only be negative if box allows deobligation
      var icIsNegAndNotAllowed = (cgTotals.income < 0 && !box.canDeobligate);

      return mmIsNeg || icIsNegAndNotAllowed;

    case "isEqual":
      return (allResults.cg.isEqual && allResults.mm.isEqual && (!allResults.cg.isZero || !allResults.mm.isZero));
    case "isUnequal":
      return (!allResults.cg.isEqual || !allResults.mm.isEqual);
    case "isNeg":
      return (allResults.cg.isNeg || allResults.mm.isNeg);
    case "isPdr":
      return ((allResults.cg.isBox || allResults.mm.isBox) && hasActiveBox() && getActiveBox().boxName === "pdrBox");
    case "isBox":
      return (allResults.cg.isBox || allResults.mm.isBox) && hasActiveBox() &&  getActiveBox().boxName !== "pdrBox"
    case "isZero":
      return (allResults.cg.isZero && allResults.mm.isZero);
    default:
      return null;
  }
}
/** 
 * @param {validationPairResults} results 
 * 
*/
function getUnbalanceBudgetMessage(results) {
  var messages = getBudgetMessages();
  var unbalancedPairs = [];
  if (!results.cg.isEqual) unbalancedPairs.push(messages.cg);
  if (!results.mm.isEqual) unbalancedPairs.push(messages.mm);
  var msgParts = messages.unbalance.slice(0);
  msgParts[1] = unbalancedPairs.join(" and ");
  return msgParts.join(" ");
}
/**
 * @param {boxName | "None"} box
 * @param {validationPairResults} allResults 
 * @returns {{msg: string, color: string}}
 */
function generateMergedValidMessage(box, allResults) {
  var activeBoxMessages = /** @type {validationBoxConfig}*/(getBoxValidationMessages(/** @type {boxName | "None"}*/(box)) || vr().boxMessages.None.preValidationMsg);
  var messages = vr().messages;
  var boxMsg = (activeBoxMessages.validationHeadMsg == null) ? [activeBoxMessages.preValidationMsg] : [activeBoxMessages.preValidationMsg, activeBoxMessages.validationHeadMsg];
  var isPdr = getMergedStatus("isPdr", allResults);

  if (isPdr) {
    var pdrBodyMsg = messages.pdr.slice(0);
    pdrBodyMsg[0] = formatCurrency(geticTotalAmount());
    boxMsg.push(pdrBodyMsg.join(" "));
  }
  var status = {
    balance: getMergedStatus("isEqual", allResults),
    neg: getMergedStatus("isNeg", allResults),
    idle: getMergedStatus("isZero", allResults),
    unbalance: getMergedStatus("isUnequal", allResults)
  }

  var statusColor = "boxMode";
  for (var s in status) if (/** @type {boolean}*/(status[/** @type {keyof status}*/(s)]) === true) statusColor = s;
  var statusMsg = statusColor === "unbalance" ? getUnbalanceBudgetMessage(allResults) : messages[/** @type {keyof status}*/(statusColor)].join(" ");
  return { msg: [boxMsg.join(" "), statusMsg].join(" "), color: /**@type {stateKey}*/(statusColor) }
}
/**
 * 
 * @param {validPairs} targetResult 
 * @param {validationPairResults} allResults 
 * @returns {validation}
 */
function analyzeValidationResults(targetResult, allResults) {
  var messages = vr().messages;
  var colors = states();
  var isActiveBox = hasActiveBox();

  // Priority 4: Negative Error
  if (targetResult.isNeg && (getMergedStatus("isNegError", allResults) || getMergedStatus("isNegNonMon", allResults))) {
    var errorMsg = messages.negError.slice(0);
    var box = getActiveBox();
    errorMsg[1] = hasActiveBox() && !box.canDeobligate ? box.label : vr().keyPairs.mm.label;
    return {
      msg: errorMsg.join(" "),
      fill: colors.negError.fill,
      text: colors.negError.text,
      code: "isNegError"
    }
  }
  // Priority 3: Deobligation
  if (getMergedStatus("isNeg", allResults)) {
    var negMsg = messages.neg.slice(0);
    negMsg[1] = formatCurrency(geticTotalAmount());
    return {
      msg: negMsg.join(" "),
      fill: colors.deobligation.fill,
      text: colors.deobligation.text,
      code: "deobligation"
    };
  }

  // Priority 2: Box/PDR
  if (isActiveBox && (getMergedStatus("isBox", allResults) || getMergedStatus("isPdr", allResults))) {
    var box = getActiveBox();
    var boxMsg = generateMergedValidMessage(box.boxName, allResults);
    var boxColor = colors[/** @type {stateKey}*/(boxMsg.color)] || colors.boxMode;
    return {
      msg: boxMsg.msg,
      fill: boxColor.fill,
      text: boxColor.text,
      code: /** @type {stateKey}*/(boxMsg.color)
    };
  }

  // Priority 1A: Balanced (non-zero)
  if (getMergedStatus("isEqual", allResults)) {
    return {
      msg: messages.balance.join(" "),
      fill: colors.balance.fill,
      text: colors.balance.text,
      code: "balance"
    };
  }

  // Priority 1B: Unbalanced (non-zero)
  if (!targetResult.isEqual || getMergedStatus("isUnequal", allResults)) {
    return {
      msg: getUnbalanceBudgetMessage(allResults),
      fill: colors.unbalance.fill,
      text: colors.unbalance.text,
      code: "unbalance"
    };
  }
  // Priority 0: Zero/Idle
  if ((targetResult.isZero || getMergedStatus("isZero", allResults) && !getMergedStatus("isBox", allResults))) {
    return {
      msg: messages.idle.join(" "),
      fill: colors.idle.fill,
      text: colors.idle.text,
      code: "idle"
    };
  }

  // Fallback
  return {
    msg: ["Critical Error! Validation Has Failed, Invalid Data Found", vpairs()[/** @type {"cg" | "mm"}*/(targetResult.pairKey)].label].join(": "),
    fill: colors.error.fill,
    text: colors.error.text,
    code: "error"
  };
}
/** 
 * @param {"cg" | "mm"} validKey
 * 
*/
function processFullValidation(validKey) {
  if (!validKey) {
    log("Invalid validation key", validKey);
    return getValidation();
  }

  var pairResults = validateAllFieldPairs();
  var target = pairResults[validKey];

  var verdict = analyzeValidationResults(target, pairResults);
  return verdict;
}

/**
 * @param {actionArg} actionArg
 * @returns {validation}
*/
function handleQuickValidation(actionArg) {
  if (isGuardActive("validate")) return getValidation();
  var messages = vr().messages;

  switch (actionArg.action) {
    case "deobligate": {
      var deobColor = getColorForStatus("deobligation");
      var deobMSg = messages.neg.slice(0);
      deobMSg[1] = formatCurrency(geticTotalAmount());
      return { msg: deobMSg.join(" "), fill: deobColor.fill, text: deobColor.text, code: "deobligation" };
    }
    case "box":
    case "pdrBox":
      var boxName = actionArg.action === "pdrBox" ? actionArg.action : actionArg.value;
      var boxConfigMsg = getBoxValidationMessages(/** @type {boxName} */(boxName));
      var boxColor = states().boxMode;
      var boxMessage = boxConfigMsg.validationHeadMsg == null ? boxConfigMsg.preValidationMsg : [boxConfigMsg.preValidationMsg, boxConfigMsg.validationHeadMsg].join(" ");
      return { msg: boxMessage, fill: boxColor.fill, text: boxColor.text, code: "boxMode" };
    case "zero":
      var idleColor = getColorForStatus("idle");
      return { msg: messages.idle.join(" "), fill: idleColor.fill, text: idleColor.text, code: "idle" };
    default: {
      var message = vr().messages.errorMsg;
      message[1] = actionArg.value;
      return { msg: message.join(" "), fill: states().error.fill, text: states().error.text, code: "error" };
    }
  }
}

/**
 * 
 * @param {actionArg} actionArg 
 * @param {totalConfig} config
 * @returns {validation}
 * 
*/
function validateTotals(actionArg, config) {
  if (isGuardActive("validate") || !config.validate) return getValidation();
  activateGuards("validate", "On");
  var validKey = config.key;
  var quickCaller = false;
  var result;
  if (actionArg && actionArg.action !== "passive") {
    result = handleQuickValidation(actionArg);
    quickCaller = true;
  } else {
    quickCaller = false;
    result = processFullValidation(validKey);
  }
  if (result == null) result = processFullValidation(validKey);

  if (arrayIncludes(["idle", "deobligation", "balance", "unbalance"], result.code)) {
    setGrandTotalFieldColors(getColorForStatus(/** @type {stateKey} */(result.code)), config.key);
  }
  return result;
}