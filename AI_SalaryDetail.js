
//====AI SALARY DETAIL====
/**
 * 
 * @returns {boolean}
 */
function evaluateStaffAndFlipswitch() {
  var cache = getSalaryCache();
  var resultExit = cache.flipKey !== "on";
  log("Early Exit for Salary Detail", resultExit);
  if (resultExit) return false;
  return true;
}

/**
 * 
 * @param {string} type 
 * @returns {total}
 */
function getDetailAmounts(type) {
  var array = generateFieldNameArrays(type, getStaffTotal(), false, false);
  var total = 0;
  for (var t = 0; t < array.length; t++) {
    var field = getFieldCache(array[t]);
    if (field == null) continue;
    total += floatizer(field.value) || 0;
  }
  return Math.round(total);
}

/**
 * 
 * @param {string[]} bases 
 * @returns {total}
 */
function getBudgetAmounts(bases) {
  var fieldTotal = 0;
  for (var b = 0; b < bases.length; b++) {
    var fieldName = bases[b];
    var field = getFieldCache(fieldName);
    if (field == null) continue;
    fieldTotal += floatizer(field.value) || 0;
  }
  return Math.round(fieldTotal);
}

/**
 * 
 * @param {salaryNameObj} nameObj
 * @returns {{salary:{budget: number, detail: number}, fringe:{budget: number, detail: number}}}
 */
function generateAmountObject(nameObj) {
  return {
    salary: {
      budget: getBudgetAmounts(nameObj.salary),
      detail: getDetailAmounts("calcSalary"),
    },
    fringe: {
      budget: getBudgetAmounts(nameObj.fringe),
      detail: getDetailAmounts("calcFringe"),
    }
  }
}

/**
 * 
 * @param {{budget: number, detail: number}}amountObj 
 * @returns {{eval: boolean, difference:number}}
 */
function evaluateFieldDetailValues(amountObj) {
  if (amountObj.budget === amountObj.detail) return { eval: false, difference: 0 }
  return { eval: true, difference: floatizer(amountObj.budget - amountObj.detail) }
}

/**
 * 
 * @returns {validation | null}
 */
function salaryValidation() {
  var gcache = [];
  /** @type {guardName[]}*/var guards = ["seq", "calc", "result", "validate"];
  for (var g = 0; g < guards.length; g++) {
    gcache.push(isGuardActive(guards[g]) === true ? "On" : "Off");
  }
  activateMultiGuards(guards, "On");
  var nameObj = getSalaryFieldnames();
  var amountObj = /** @type {amountObj}*/generateAmountObject(nameObj);
  var messages = getsalaryValidationMsg();
  var msg = [];

  var differences = [evaluateFieldDetailValues(amountObj.salary), evaluateFieldDetailValues(amountObj.fringe)];
  if (differences[0].eval === false && differences[1].eval === false) return null;
  for (var d = 0; d < differences.length; d++) {
    if (differences[d].eval === false) continue;
    var diffMsg = d === 0 ? "salary:" : "fringe:";
    msg.push(diffMsg + " (" + formatCurrency(differences[d].difference) + ")");
  }
  var text = msg.join(" and ");
  var color = getColorForStatus("salary");
  for (var g = 0; g < guards.length; g++) {
    activateGuards(guards[g], gcache[g]);
  }
  return {
    msg: [messages, text].join(" "),
    fill: color.fill,
    text: color.text,
    code: "salary"
  }
}

/**
 * 
 * @param {string} result 
 * @returns {number}
 */
function getRowNumber(result) {
  var rowMax = getRowMax();
  var resultArray = generateFieldNameArrays("result", rowMax, false, false);
  for (var r = 0; r < rowMax; r++) {
    if (result === resultArray[r]) return r;
  }
  return -1;
}

/**
 * 
 * @param {number} percentage 
 * @returns {number}
 */
function percentageStandardizer(percentage) {
  var percent = floatizer(percentage);
  if (percent > 1) return (percent / 100) || 0;
  return percent || 0;
}

/**
 * 
 * @param {number} percent 
 * @param {string} salary 
 * @param {string} fringe 
 * @returns {number}
 */
function calculateSalaryTotal(percent, salary, fringe) {
  var salaryAmount = percent == 0 ? floatizer(salary) : (floatizer(percent) * floatizer(salary));
  return !fringe ? salaryAmount : (salaryAmount + floatizer(fringe)) || 0;
}

/**
 * @param {any} value 
 * @param {number} quant 
 * @returns {string | null}
 */
function processQuant(value, quant) {
  var notation = numberNotation(quant)
  return quant === 0 ? null : [value, "(" + notation + ")"].join(" ");
}
/** @param {any} value @returns {string | null}*/
function processNewExist(value) { return value !== "Select" ? value : null; }
/** @param {any} value @returns {string | null}*/
function processFullPart(value) { return value !== "Select" ? value : null; }
/** @param {any} value @param {number} quant @returns {string | null}*/
function processJobTitle(value, quant) {
  var plural = (quant >= 2) ? [value, "s each @"] : [value, "@"];
  return value === "" ? null : plural.join(" ");
}
/** @param {number} percentage @returns {string | null}*/
function processTimePercent(percentage) {
  var pctDisplay = Math.round(percentage * 100);
  return pctDisplay === 0 ? null : (pctDisplay + "% of");
}
/** @param {any} value @param {number}percent @returns {string | null} */
function processCalcSalary(value, percent) {
  var salary = formatCurrency(value);
  var salaryAmount = formatCurrency(floatizer(percent * value));
  return value === 0 ? null : [salary, "for", salaryAmount, "in salary"].join(" ");
}
/** @param {any} value @returns {string} */
function processCalcFringe(value) {
  return floatizer(value) === 0 ? "." : ["and", formatCurrency(value), "in fringe benefits."].join(" ");
}

/**
 * 
 * @param {salaryDetailObj} parts 
 * @returns {string[] | null}
 */
function assembleResultParts(parts) {
  var resultString = [];

  for (var p in parts) {
    //@ts-ignore
    resultString.push(parts[p]);
  }
  log("Returned Assembled Parts " + resultString.join(", "), !arrayIncludes(resultString, null));
  if (arrayIncludes(resultString, null)) return null;
  return resultString;
}

/**
 * 
 * @param {{percentage: number, quant: number}} items 
 * @param {salaryDetailObj} detail 
 * @returns {string[] | null}
 */
function resultPartProcessor(items, detail) {
  var quant = items.quant;
  var percent = items.percentage;
  var resultParts = {
    calcQuant: processQuant(detail.calcQuant, quant) || null,
    newExist: processNewExist(detail.newExist),
    fullPart: processFullPart(detail.fullPart),
    jobTitle: processJobTitle(detail.jobTitle, quant),
    timePercent: processTimePercent(percent),
    calcSalary: processCalcSalary(detail.calcSalary, percent),
    calcFringe: processCalcFringe(detail.calcFringe)
  }
  return assembleResultParts(resultParts) || null;
}

/**
 * 
 * @param {salaryDetails} inputs 
 * @returns {string | null}
 */
function resultProcessor(inputs) {
  var items = {
    percentage: percentageStandardizer(floatizer(inputs.timePercent)),
    quant: floatizer(inputs.calcQuant)
  }
  log("Result Processor Begings", items.quant > 0);

  var result = [resultPartProcessor(items, inputs), "=",];
  if (items.quant <= 0 || result == null) return "";
  var total = calculateSalaryTotal(items.percentage, inputs.calcSalary, inputs.calcFringe);
  result.push(formatCurrency(total));
  return result.join(" ");
}

/**
 * 
 * @param {any[]} nameArray 
 * @returns {{calcQuant: string, newExist: string, fullPart: string, jobTitle: string, timePercent: string, calcSalary: string, calcFringe: string}}
 */
function getResultParts(nameArray) {
  var inputs = getSalaryFieldInputs();
  var keys = getCalcNames();

  for (var k = 0; k < keys.length; k++) {
    var key = keys[k]
    var field = getFieldCache(nameArray[k]);
    if (field == null) continue;
    //@ts-ignore

    inputs[key] = arrayIncludes(["calcQuant", "timePercent", "calcSalary", "calcFringe"], key) ? floatizer(field.value) : field.value || "";
  }
  return inputs;
}

/**
 * FIXED: Check if calculator should be active before generating details
 */
function generateSalaryDetail() {
  var flipKey = getSalaryCache().flipKey;
  var shouldShow = flipKey === "on" && evaluateFieldValues();

  for (var r = 0; r < getRowMax(); r++) {
    var resultName = ("result." + r);
    var resultField = getFieldCache(resultName);
    if (resultField == null) continue;

    // FIXED: Show result fields only when calculator is on
    var viz = shouldShow ? 0 : 1;
    resultField.display = viz;
    resultField.value = shouldShow ? (generateResults(getRowNumber(resultName)) || "") : "";
  }
}

/**
 * 
 * @param {number} row 
 * @returns {string}
 */
function generateResults(row) {
  var flipKey = getSalaryCache().flipKey;
  if (flipKey !== "on") {
    resetSalaryDetailFields(flipKey);
    return "";
  }
  //@ts-ignore
  var guardresult = isGuardActive("result");
  log("Result Message Assembly Begins for Result." + row, guardresult === false);
  if (guardresult === true || row === -1) return "";
  activateGuards("result", "On");

  var salaryNames = generateSalaryArray(row);
  if (salaryNames == null) return "";
  var parts = getResultParts(salaryNames);
  var resultString = resultProcessor(parts);
  var valid = salaryValidation();
  if (resultString !== null && valid !== null) log("Salary Validation Set Successfully", setCalculatorConfigs(valid));
  log("Salary Detail Assembly Complete. Result", resultString);
  activateGuards("result", "Off");
  return resultString || "";
}