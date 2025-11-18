// @ts-check
function salaryFringeClosure() {
  /**@typedef {{salary: number, fringe: number}} salaryFringeObj */
  var values = { salary: 0, fringe: 0 };
  /**
   * @param {{action: "salary" | "fringe" | "reset", value: any}} totalAction
   */
  return function (totalAction) {
    if (totalAction.action === "reset") values = { salary: 0, fringe: 0 };
    var category = /** @type {keyof salaryFringeObj}*/(totalAction.action) === "salary" ? values.salary : values.fringe;
    if (totalAction.value === "get") return category;
    category += floatizer(totalAction.value);
  }
}
var salaryFringe = salaryFringeClosure();

function calculatorTrigger() {
  if (isGuardActive("result"))return "Result:";
  var staff = getFieldCache("staffTotal");
  var staffArg = getStaffTotal();
  calculateSalary();
  staffToggle(staffArg);
  var config = getSalaryConfigs();
  var calcBaseNames = config.calcBaseNames;

  var activeCalcConfigs = {
    msg: config.calculatorMessages.on,
    fill: states().balance.fill,
    text: states().balance.text,
    code: "calcOn"
  }
  if (staffArg >= 0 && staffArg <= getRowMax()) {
    setSalaryCache({ staff: staffArg, flipKey: "on" })
    salaryFieldVisibility(staff.value);
    setCalculatorConfigs(/**@type {validation}*/(activeCalcConfigs))
  }
  if (!evaluateFieldValues()) {
    var v = isGuardActive("validate") ? "On" : "Off";
    activateGuards("validate", "Off");
    setValidation(/**@type {validation}*/(getValidCache()),"all");
    activateGuards("validate", v);

    earlyExit();
    resetSalaryDetailFields("off");
    for (var r = 0; r < getRowMax(); r++) {
      for (var f = 0; f < calcBaseNames.length; f++) {
        var field = getFieldCache(calcBaseNames[f] + "." + r);
        if (field) {
          field.value = (calcBaseNames[f] === "newExist" || calcBaseNames[f] === "timePercent") ? "Select" : "";
        }
      }
    }
  }
  if (staffArg > 5) staff.display = 0;

  return "Result:";
}
/**
 * 
 * @returns {validation | null}
 */
function salaryValidation() {
  var gcache = [];
  var guards = getGuardKeys();
  for (var g = 0; g < guards.length; g++) {
    gcache.push(isGuardActive(guards[g]) === true ? "On" : "Off");
  }
  activateAllGuards("On");
  var configs = getSalaryConfigs();
  var nameObj = configs.salaryFieldNames;
  var amountObj = /** @type {amountObj}*/(generateAmountObject(nameObj));
  var messages = configs.calculatorMessages.salary;
  var msg = [];

  var differences = {
    salary: evaluateFieldDetailValues(/**@type {Amounts}*/(amountObj.salary)),
    match: evaluateFieldDetailValues(amountObj.fringe)
  };
  log("Evaluations for Salary and Fringe", [differences.salary.difference, differences.match.difference].join(", "));
  if (!differences.salary.eval && !differences.match.eval) return null;

  for (var d in differences) {
    var diff = /**@type {evals}*/(differences[/**@type {keyof differences}*/(d)])
    if (!diff.eval) continue;
    msg.push([d, ["(", formatCurrency(Math.abs(diff.difference)), ")"].join("")].join(", "));
  }
  for (var g = 0; g < guards.length; g++) {
    activateGuards(guards[g], gcache[g]);
  }
  log("Salary Validaiton Result", [messages, msg.join(" and ")].join(" "));
  return {
    msg: [messages, msg.join(" and ")].join(" "),
    fill: states().salary.fill,
    text: states().salary.text,
    code: "salary"
  }
}
/**@param {number} row */
function resultField(row) {
  var result = getFieldCache("result." + row);
  var config = getSalaryConfigs();

  var resultString = [];
  var quant = 0;
  var percent = 0;
  var salary = 0;

  for (var c = 0; c < config.calcBaseNames.length; c++) {
    var field = getFieldCache(config.calcBaseNames[c] + "." + row);
    var fieldValue = field ? field.value : "";
    if (c == (getRowLength() - 1)) break;
    if (fieldValue == "" || fieldValue == "Select" || field.value === 0) {
      result.display = 1;
      return "";
    }
    switch (c) {
      case 0: {
        quant = floatizer(field.value);
        resultString.push([field.value, " ", "(", numberNotation(floatizer(field.value)), ")"].join(""));
        break;
      }
      case 1: {
        resultString.push(field.value);
        break;
      }
      case 2: {
        resultString.push(field.value);
        break;
      }
      case 3: {
        var plural = quant > 1 ? field.value + "s each @" : field.value + " @";
        resultString.push(plural);
        break;
      }
      case 4: {
        var per = floatizer(field.value) || 1;
        percent = per > 1 ? (per / 100) : per;
        resultString.push(Math.round(percent * 100) + "% of");
        break;
      }
      case 5: {
        var salField = floatizer(field.value);
        var perSal = (percent * salField);
        salary = perSal;
        salaryFringe({ action: "salary", value: floatizer(perSal * quant) });
        //@ts-ignore
        resultString.push([util.printf("$%,0.0f", salField), "for", util.printf("$%,0.0f", perSal), "in salary"].join(" "));
        break;
      }
    }
  }
  var fringeField = getFieldCache("calcFringe." + row);
  var fringe = fringeField ? floatizer(fringeField.value) : 0 || 0;

  salaryFringe({ action: "fringe", value: (fringe * quant) })

  var subTotal = floatizer(salary + fringe);
  var total = (subTotal * quant);
  //@ts-ignore
  resultString.push(fringe === 0 ? "" : ["+", util.printf("$%,0.0f", fringe), "in fringe benefits"].join(" "));
  //@ts-ignore
  resultString.push(["=", util.printf("$%,0.0f", total)].join(" "));
  result.display = 0;

  return resultString.join(" ");
}
function reviewBox() {
  var box = "reviewBox";
  var sequence = [{ box: 0, start: 35, end: 51 }, { box: 1, start: 67, end: 78 }, { box: 2, start: 52, end: 66 }, { box: 3, start: 79, end: 81 }, { box: 4, start: 92, end: 96 }, { box: 5, start: 27, end: 32 }, { box: 6, start: 33, end: 40 }, { box: 7, start: 41, end: 43 }, { box: 8, start: 30, end: 34 }, { box: 9, start: 82, end: 91 }];

  for (var b = 0; b < sequence.length; b++) {
    var element = sequence[b];
    var boxField = getFieldCache(box + element.box);
    var check = false;
    for (var f = element.start; f <= element.end; f++) {
      var fieldName = (b >= 5 && b <= 7) ? "Pages_" : "Text";
      var field = getFieldCache(fieldName + f);
      if (field == null) continue;
      if (field && !arrayIncludes(["na", "NA", "n/a", "N/A", ""], field.value)) {
        check = true;
        log("Value Found in FieldName " + fieldName + f, check);
        break;
      }
    }
    if (boxField) {
      boxField.value = check === true ? "Yes" : "Off";
      log(["Review Box", element.box, "Has Been Checked"].join(" "), check);
      check = false;
    }
  }
  return "Review";
}
(function resetAll() {
  activateAllGuards("Off");
  getFieldCache("clear");
  activateNegGuard("icTotal", "reset");
  totalBuffer.check("reset");
  totalClosure({ action: "reset", value: null });
  //@ts-ignore
  console.println(["All Guards Deactivated...", "Field Cache Cleared...", "Negative Guard Reset...", "New Buffers Loaded... Reset Complete."].join("\n"));
})();