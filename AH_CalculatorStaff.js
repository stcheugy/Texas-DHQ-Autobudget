//@ts-check

//====AH CALCULATOR STAFF====
//STAFF TOGGLE AND RESULT FIELDS ARMS
/**
 * 
 * @param {number} rowNumber 
 * @returns {string[]} 
 */
function generateSalaryArray(rowNumber) {
  var calcFields = getCalcNames();
  var salaryNames = [];
  for (var c = 0; c < calcFields.length; c++) {
    var name = calcFields[c] + "." + rowNumber;
    salaryNames.push(name);
  }
  return salaryNames;
}
/**
 * 
 * @param {validation} items 
 * @returns {boolean}
 */
function setCalculatorConfigs(items) {
  var g = isGuardActive("calc");
  activateGuards("calc", "On");
  var calculator = getFieldCache("calculator");
  if (calculator == null) { activateGuards("calc", g ? "On" : "Off"); return false; }
  log("Calculator Color and Value Have Changed and Set", setCalcValidationIfChanged("calculator", items));
  activateGuards("calc", g ? "On" : "Off");
  return true;
}

function earlyExit() {
  log("Early Exit for Salary Detail Triggered", true);
  var color = states().idle;
  setCalculatorConfigs({ msg: getCalculatorMsg(/**@type {flipKey}*/("off")), fill: color.fill, text: color.text, code: "idle" });
  setSalaryCache({ staff: (getRowMax() + 1), flipKey: "off" });
  // FIXED: Hide staff field on early exit
  setStaffVisibility(false);
}

/**
 * 
 * @param {number} arg 
 * @returns {boolean}
 */
function evaluateStaffArg(arg) {
  var n = floatizer(arg);
  if (n < 0) return false;
  if (n > getRowMax()) return false;
  return true;
}

/**
 * 
 * @param {number} arg 
 * @returns {number}
 */
function analyzeStaffArg(arg) {
  var field = getFieldCache("staffTotalCache");
  if (field == null) return -1;
  field.value = arg;
  return arg;
};

/**
 * @param {number} staffArg
 * @returns {number}
 */
function staffTotalCache(staffArg) {
  var field = getFieldCache("staffCache");
  if (field === null) return -1;
  if (evaluateStaffArg(staffArg) === false) return -1
  return analyzeStaffArg(staffArg);
}

function getStaffTotal() {
  var staff = getFieldCache("staffTotal");
  if (staff) return floatizer(staff.value);
  return 0;
}

//CALCULATOR ITEMS
/**
 * 
 * @param {number} staff 
 * @param {boolean} fieldCheck
 * @returns {"breach" | "on" | "off"}
 */
function generateFlipKey(staff, fieldCheck) {
  var key = "Flip Key Generated";
  if (floatizer(staff) >= getRowMax()) return log(key, "breach");
  else if (floatizer(staff) <= 0 || fieldCheck === false) return log(key, "off");
  return log(key, "on");
}

/**
 * 
 * @param {flipKey | "salary" | "error"} key 
 * @returns {validation}
 */
function getCalcItems(key) {
  if (key == null) key = "error";

  var keyMsg = function () {
    if (key === "salary") return salaryValidation();
    return getCalculatorMsg(key);
  };
  var code = {
    error: "error",
    breach: "breach",
    salary: "salary",
    off: "idle",
    on: "balance"
  }
  var colorCode = code[key] || code.error;
  var colors = states()[/** @type {keyof globalStates}*/(colorCode)] || states().error;

  return { msg:/** @type {string} */(keyMsg()), fill: colors.fill, text: colors.text, code: /**@type {stateKey}*/(colorCode) };
}

function getSalaryExpenses() {
  /** @type {salaryFeilds}*/var arr = getSalaryFieldnames();
  var gcache = isGuardActive("seq") === true ? "On" : "Off";
  activateGuards("seq", "On");
  var values = [];
  for (var cat in arr) {
    var obj = cat === "salary" ? arr.salary : arr.fringe;
    for (var n = 0; n < obj.length; n++) {
      var field = getFieldCache(obj[n]);
      if (field == null) continue;
      values.push(floatizer(field.value) || 0);
    }
  }
  activateGuards("seq", gcache);
  return values;
}

function getRowLength() { return getSalaryConfigs().rowLength }

/**
 * FIXED: Properly show/hide staff field based on flip parameter
 * @param {boolean} flip - true to show, false to hide
 */
function setStaffVisibility(flip) {
  var staffField = getFieldCache(calculatorConfigs.staffName);
  var viz = flip ? 0 : 1;  // 0 = visible, 1 = hidden
  if (staffField) {
    staffField.display = viz;
    return true;
  }
  return false;
}

/**
 * 
 * @param {number} rows
 * @returns {true}
 */
function salaryFieldVisibility(rows) {
  var questionText = getSalaryConfigs().questionText;
  var questions = generateFieldNameArrays("question", questionText.length, false, false);

  // FIXED: Always show staff field when salary fields are visible
  setStaffVisibility(true);

  for (var q = 0; q < questionText.length; q++) {
    var qField = getFieldCache(questions[q]);
    if (qField && qField.display === 0) continue;
    if (qField) {
      qField.display = 0;
      qField.value = questionText[q];
    }
  }
  for (var r = 0; r < getRowMax(); r++) {
    var salaryNames = generateSalaryArray(r);
    for (var s = 0; s < salaryNames.length; s++) {
      var viz = r < rows ? 0 : 1;  // FIXED: Changed <= to < for correct row count
      var field = getFieldCache(salaryNames[s]);
      if (field == null || (field && field.display === viz)) continue;
      field.display = viz;
    }
  }
  return true;
}

/** @param {number} row */
function resetSalaryFields(row) {
  var base = getCalcNames();
  var index = [getIndex(base, "fullPart"), getIndex(base, "newExist")];
  var number = [getIndex(base, "calcSalary"), getIndex(base, "calcFringe"), getIndex(base, "timePercent"), getIndex(base, "calcQuant")];
  var names = generateSalaryArray(row);
  if (names == null) return;
  for (var d = 0; d < names.length; d++) {
    var field = getFieldCache(names[d]);
    if (field == null) continue;
    field.display = 1;
    if (d === index[0] || d === index[1]) continue;
    field.value = arrayIncludes(number, d) ? 0 : "";
  }
}

/**
 * 
 * @param {flipKey} key 
 * @returns {true}
 */
function resetSalaryDetailFields(key) {
  var guards = [isGuardActive("calc") ? "On" : "Off", isGuardActive("result") ? "On" : "Off"];
  activateMultiGuards(["calc", "result"], "On");
  var max = getRowMax();
  var questions = generateFieldNameArrays("question", getRowLength(), false, false);
  var results = generateFieldNameArrays("result", max, false, false);

  for (var n = 0; n < questions.length; n++) {
    var qField = getFieldCache(questions[n]);
    if (qField) {
      qField.value = "";
      qField.display = 1;
    }
  }
  for (var r = 0; r < max; r++) {
    var rField = getFieldCache(results[r]);
    if (rField) {
      rField.value = "";
      rField.display = 1;
    }
    resetSalaryFields(r);
  }

  // FIXED: Hide staff field when resetting
  setStaffVisibility(false);

  setSalaryCache({ staff: key === "breach" ? 5 : 0, flipKey: key })
  for (var g = 0; g < guards.length; g++) activateGuards(g === 0 ? "calc" : "result", guards[g]);
  return true;
}

/**
 * 
 * @param {number} staffArg 
 * @returns 
 */
function staffToggle(staffArg) {
  var guardstaff = isGuardActive("staff");
  log("Staff Toggle Function Begins With " + staffArg, !guardstaff);
  activateGuards("staff", "On");
  var staff = staffTotalCache(staffArg);
  if (guardstaff) return staffArg;

  var flipKey = generateFlipKey(floatizer(staffArg), true);
  var items = getCalcItems(flipKey);

  log("Salary Cache Has Been Set", setSalaryCache({ staff: floatizer(staffArg), flipKey: flipKey }));

  if (flipKey === "on") {
    log("Salary Field Visibility Have Been Set", salaryFieldVisibility(staff));
    // FIXED: Explicitly show staff field when calculator is on
    setStaffVisibility(true);
  } else {
    log("Salary Field Visibility Have Been Reset", resetSalaryDetailFields(flipKey));
    // FIXED: Explicitly hide staff field when calculator is off
    setStaffVisibility(false);
  }

  log("Staff Triggered Calculator Configs Set", setCalculatorConfigs(items))
  activateGuards("staff", "Off");
}

function calculateSalary() {
  var flipswitch = (evaluateFieldValues());

  // FIXED: Early exit if no salary fields have values
  if (!flipswitch) {
    if (!isGuardActive("calc")) {
      setStaffVisibility(false);
      var colors = getColorForStatus(getCalculatorColors().off);
      var validation = { msg: getCalcMessages().off, fill: colors.fill, text: colors.text, code: "idle" };
      setCalculatorConfigs(/** @type {validation}*/(validation));
    }
    return;
  }

  // FIXED: Don't run if calculator guard is active
  if (isGuardActive("calc")) return;

  log("Calculate Salary Function begins", flipswitch);

  activateGuards("calc", "On");

  // FIXED: Always show staff field when calculator is active
  setStaffVisibility(true);

  var staff = getStaffTotal();
  var flipKey = generateFlipKey(staff, flipswitch);
  var items = getCalcItems(flipKey);

  log("Staff Total Cache Has Been Set", setSalaryCache({ staff: staff, flipKey: flipKey }));
  log("Calculate Salary Complete", setCalculatorConfigs(items));
  activateGuards("calc", "Off");
}
