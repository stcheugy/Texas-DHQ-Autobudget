//@ts-check
//====AB AUTOBUDGET CONFIGS====
/**
 * 
 * @param {any} context 
 * @returns {any}
 */
//@ts-ignore
function makeFieldCache(context) {
  /** @type {{ [key: string]: any }} */
  var cache = {};
  return function (/** @type {string} */ fieldName) {
    if (fieldName === "clear") {
      cache = {};
      return true;
    }
    if (fieldName == null) return null;
    if (!(fieldName in cache)) {
      cache[fieldName] = context.getField(fieldName);
    }
    return cache[fieldName];
  };
}
var getFieldCache = makeFieldCache(this);
/**
 * 
 * @param {any} label 
 * @param {any} val 
 * @returns {any}
 */
function log(label, val) {
  //@ts-ignore
  console.println("\n" + [label + ":", JSON.stringify(val), "(" + (val == null ? "null Value" : "Valid") + ")"].join(" "));
  return val;
}
/**
 * 
 * @param {any[]} arr 
 * @param {any} val 
 * @returns {boolean} 
 */
function arrayIncludes(arr, val) {
  for (var a = 0; a < arr.length; a++) {
    if (arr[a] == val) return true;
  }
  return false;
}
/**
 * Creates a buffer system to prevent recursive calculations
 * @returns {bufferReturns}
 */
// --- Recursion / re-entry guard (single source of truth) ---
/**
 * Creates a buffer system to prevent recursive calculations
 * @returns {bufferReturns}
 */
function createTotalBuffer() {
  /** @type {BufferState} */
  var state = {};           // presence = "inside"
  /** @type {string[]} */
  var stack = [];
  var max = 4;

  return {
    max: max,
    /** @param {BufferName} fieldName @returns {boolean} */
    isInBuffer: function (fieldName) {
      return arrayIncludes(stack, fieldName);
    },

    /** @param {BufferName | "reset"} fieldName @returns {boolean} */
    check: function (fieldName) {
      if (fieldName === "reset") {
        log("Buffers Are Reset", true);
        state = {};
        stack = [];
        return true;
      }

      // Block if currently processing (Enter or Exit)
      if (state[fieldName] === "Enter") {
        log(fieldName + " already processing, sit yo ass down", null);
        return false;
      }

      if (stack.length >= max) {
        //@ts-ignore
        console.println("Stack Max Reached: " + fieldName);
        return false;
      }

      // Enter the buffer
      state[fieldName] = "Enter";
      log("New Buffer Entry", fieldName);
      stack.push(fieldName);
      return true;
    },

    /** @param {BufferName} fieldName @returns {boolean} */
    complete: function (fieldName) {
      if (fieldName == null) return log("Buffer Completion Failed", fieldName);

      // Remove from stack first
      var idx = -1;
      for (var i = 0; i < stack.length; i++) {
        if (stack[i] === fieldName) {
          idx = i;
          break;
        }
      }
      if (idx >= 0) {
        stack.splice(idx, 1);
      }
      /**@type {BufferState}*/
      var newState = {};
      for (var s in state) {
        if (s === fieldName) continue;
        newState[s] = state[s];
      }
      state = newState;

      return true;
    },

    /** @returns {{ state: BufferState, stack: string[], depth: number, max: number}} */
    getState: function () {
      return {
        state: state,
        stack: stack.slice(0),
        depth: stack.length,
        max: max
      };
    }
  };
}
var totalBuffer = createTotalBuffer();
/** @param {BufferName | "reset"} fieldName */function checkTotalBuffer(fieldName) { return totalBuffer.check(fieldName); }

function getBufferState() { return totalBuffer.getState(); }
function isOverStacked() {
  var s = totalBuffer.getState();
  return s.depth >= s.max;
}

/**
 * 
 * @returns {any}
 */
/** @param {number} total */
function makeNegFeeObj(total) { return { fee1: 0, fee2: 0, grand: /**@type {number}*/(total) }; };

/** @type {allLineConfigs} */
var lineConfigs = {
  feeCalculations: {
    obj: { fee1: 0, fee2: 0, grand: 0 },
    ten: 0.1,
    two: 0.018,
    tentwo: 0.118,
    income: ["icTotal", "imTotal"],
    expense: ["geTotal", "meTotal"],
    normal: true,
    neg: false,
    box: ["alotBox", "gikBox", "exBox"]
  },
  icTotal: {
    name: "icTotal",
    key: "cg",
    type: "income",
    line: {
      name: "inCash",
      count: 12,
    },
    subFunctions: {
      runLines: true,
      runInputs: true,
      calculateSalary: false
    },
    tentwoGrand: {
      fee1: "sscash",
      fee2: "skip",
      grand: "icGrand",
    },
    hasFees: true,
    canDeobligate: true,
    negative: {
      sibling: "geTotal",
      negField: "inCash.11",
    },
    guardedby: ["seq", "icTotal"],
    validate: true
  },
  imTotal: {
    name: "imTotal",
    key: "mm",
    type: "income",
    line: {
      name: "inMatch",
      count: 12,
    },
    subFunctions: {
      runLines: true,
      runInputs: false,
      calculateSalary: false
    },
    tentwoGrand: {
      fee1: "ssmatch",
      fee2: "skip",
      grand: "imGrand",
    },
    hasFees: true,
    canDeobligate: false,
    negative: {
      sibling: "meTotal",
      negField: "inMatch.11"
    },
    guardedby: ["seq", "imTotal"],
    validate: true,
  },
  geTotal: {
    name: "geTotal",
    key: "cg",
    type: "expense",
    line: {
      name: "grantEx",
      count: 20,
    },
    subFunctions: {
      runLines: true,
      runInputs: false,
      calculateSalary: true
    },
    tentwoGrand: {
      fee1: "grantss.0",
      fee2: "grantss.1",
      grand: "geGrand",
    },
    hasFees: true,
    canDeobligate: true,
    negative: {
      sibling: "icTotal",
      negField: "grantEx.19"
    },
    guardedby: ["seq", "geTotal"],
    validate: true
  },
  meTotal: {
    name: "meTotal",
    key: "mm",
    type: "expense",
    line: {
      name: "matchEx",
      count: 20,
    },
    subFunctions: {
      runLines: true,
      runInputs: false,
      calculateSalary: true,
    },
    tentwoGrand: {
      fee1: "matchss.0",
      fee2: "matchss.1",
      grand: "meGrand",
    },
    hasFees: true,
    canDeobligate: false,
    negative: {
      sibling: "imTotal",
      negField: "matchEx.19"
    },
    guardedby: ["seq", "meTotal"],
    validate: true,
  }
}

/** @type {allCalculatorConfigs} */
var calculatorConfigs = {
  max: 5,
  salaryFieldNames: {
    salary: ["grantEx.0", "matchEx.0"],
    fringe: ["grantEx.1", "matchEx.1"]
  },
  calculatorMessages: {
    error: "Critical Calculator Error, No FlipKey Found",
    salary: "Error! Budget and Detail Amounts Difference Found:",
    breach: "Max number of staff breached. Please include a list of staff in a separate document.",
    on: "Calculator is ON. Please enter the number of salaries this contract will cover by using menu to the right.",
    off: "Calculator is OFF. No staff salaries detected."
  },
  msgColorCodes: {
    off: "idle",
    on: "balance",
    breach: "salary",
    salary: "salary"
  },
  calcName: "calculator",
  staffName: "staffTotal",
  calcBaseNames: ["calcQuant", "newExist", "fullPart", "jobTitle", "timePercent", "calcSalary", "calcFringe"],
  rowLength: ["calcQuant", "newExist", "fullPart", "jobTitle", "timePercent", "calcSalary", "calcFringe"].length,
  flipKeys: ["breach", "on", "off"],
  resultNames: ["result.0", "result.1", "result.2", "result.3", "result.4"],
  questionText: ["What is the job title?", "How many of this title?", "Is this existing or new?", "Is this Full or Part-time?", "What % of time spent on this?", "What is the yearly salary?", "What is the yearly fringe, if any?"]
}

/** @type {allDetailConfigs} */
var detailConfigs = {
  inputBases: {
    calcQuant: "",
    newExist: "",
    fullPart: "",
    jobTitle: "",
    timePercent: "",
    calcSalary: "",
    calcFringe: ""
  },
  resultNames: ["result.0", "result.1", "result.2", "result.3", "result.4"],
  questionText: ["What is the job title?", "How many of this title?", "Is this existing or new?", "Is this Full or Part-time?", "What % of time spent on this?", "What is the yearly salary?", "What is the yearly fringe, if any?"],
  notation: {
    breach: {
      isZero: true,
      isOver99: true,
      isNegative: true
    },
    ones: { 0: "Zero", 1: "One", 2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six", 7: "Seven", 8: "Eight", 9: "Nine" },
    teens: { 10: "Ten", 11: "Eleven", 12: "Twelve", 13: "Thirteen", 14: "Fourteen", 15: "Fifteen", 16: "Sixteen", 17: "Seventeen", 18: "Eighteen", 19: "Nineteen" },
    tens: { 20: "Twenty", 30: "Thirty", 40: "Forty", 50: "Fifty", 60: "Sixty", 70: "Seventy", 80: "Eighty", 90: "Ninety" }
  },

}
/** @type {allValidationConfigs}*/
var validationRuntime = {
  // Which grand totals belong to each pair
  keyPairs: {
    cg: { key: "cg", label: "Cash/Grant", fields: ["icGrand", "geGrand"] },
    mm: { key: "mm", label: "Match/Match", fields: ["imGrand", "meGrand"] },
    totalFields: { cg: ["icTotal", "geTotal"], mm: ["imTotal", "meTotal"] },
  },
  boxMessages: {
    pdrBox: {
      preValidationMsg: "Per Diem Mode is Active.",
      validationHeadMsg: "Items Up to the Amount of",
    },
    gikBox: {
      preValidationMsg: "Gifts-in-Kind Mode is Active.",
      validationHeadMsg: null,
    },
    alotBox: {
      preValidationMsg: "Non-Monetary Mode is Active.",
      validationHeadMsg: null,
    },
    exBox: {
      preValidationMsg: "Exemption Mode is Active.",
      validationHeadMsg: "Internal Fees are Waived.",
    },
    None: {
      preValidationMsg: "Box Mode is Deactivated.",
      validationHeadMsg: "All Fields Have Been Reset.",
    }
  },
  messages: {
    cg: ["Cash Income", "Grant Expense"],
    mm: ["Match Income", "Match Expense"],
    errorMsg: ["Critical Error", "", "Amounts has Invalid Data!"],
    idle: ["All Totals are Zero", "Budget Validator is Idle..."],
    balance: ["Success!", "All Totals are Balanced!"],
    unbalance: ["Error!", "", "Totals are Not Balanced!"],
    pdr: ["", "are Included in this Contract."],
    neg: ["Deobligation Mode is Active. Negative Amounts", "", "are Automatically Balanced."],
    salary: ["Error!", "", "Amounts are Not Equal!"],
    negError: ["Error!", "", "Amounts Cannot be Negative, Returning 0"],

  },
  states: {
    //white
    idle: {
      fill: ["RGB", 1.00, 1.00, 1.00],
      text: ["RGB", 0.00, 0.00, 0.00],
    },
    //red
    unbalance: {
      fill: ["RGB", 1.00, 0.78, 0.81],
      text: ["RGB", 0.61, 0.00, 0.02],
    },
    //green
    balance: {
      fill: ["RGB", 0.78, 0.94, 0.81],
      text: ["RGB", 0.00, 0.38, 0.00],
    },
    //yellow
    boxMode: {
      fill: ["RGB", 1.00, 0.92, 0.61],
      text: ["RGB", 0.61, 0.34, 0.00],
    },
    //pink
    deobligation: {
      fill: ["RGB", 0.95, 0.81, 0.94],
      text: ["RGB", 0.32, 0.08, 0.29]
    },
    //orange
    salary: {
      fill: ["RGB", 1.00, 0.80, 0.60],
      text: ["RGB", 0.25, 0.25, 0.46],
    },
    error: {
      fill: ["RGB", 1.00, 0.80, 0.60],
      text: ["RGB", 0.32, 0.08, 0.29]
    },
    negError: {
      fill: ["RGB", 0.95, 0.81, 0.94],
      text: ["RGB", 0.61, 0.00, 0.02],
    }

  },
  // Behavior flags
  behavior: {
    // If mm pair is zero, keep cached message (don’t overwrite UI noise)
    shortCircuit: { key: "mm", mmIfZero: 0 },
    // Box/PDR text choice
    box: { pdrUsesDeobligationMsg: true }
  },
};
/**@type {allBoxConfigs} */
var boxConfigs = {
  hideFields: {
    max: 3,
    input: {
      name: "input",
      end: 3
    },
    text: {
      name: "text",
      end: 3
    },
    inCash: {
      name: "inCash",
      end: 12
    }
  },
  pdrBox: {
    boxName: "pdrBox",
    label: "Per Diem Mode",
    count: 3,
    fieldText: ["Enter Cost per Bed", "Enter Bed Quantity", "Enter Number of Days"],
    isNonMon: false,
    hasFees: true,
    canDeobligate: true,
    hasSibling: false,
    hideFields: false,
    hideCashFields: true
  },
  gikBox: {
    boxName: "gikBox",
    label: "Gifts-in-Kind Mode",
    count: 3,
    fieldText: ["Enter Cost per Unit ($/lb)", "Enter per Quantity (lbs/pallets)", "Enter Units (X lbs)"],
    isNonMon: true,
    hasFees: false,
    canDeobligate: false,
    hasSibling: false,
    hideFields: false,
    hideCashFields: true
  },
  alotBox: {
    boxName: "alotBox",
    label: "Non-Monetary Mode",
    count: 1,
    fieldText: ["Enter Non Monetary Value"],
    isNonMon: true,
    hasFees: false,
    canDeobligate: false,
    hasSibling: false,
    hideFields: false,
    hideCashFields: true
  },
  exBox: {
    boxName: "exBox",
    label: "Exemption Mode",
    count: 1,
    fieldText: ["Enter ONLY EFSP COVID Income"],
    isNonMon: true,
    hasFees: false,
    canDeobligate: false,
    hasSibling: false,
    hideFields: false,
    hideCashFields: true
  },
  none: {
    boxName: "None",
    label: "UnChecked Box",
    count: 3,
    fieldText: ["", "", ""],
    isNonMon: null,
    hasFees: true,
    canDeobligate: false,
    hasSibling: null,
    hideFields: true,
    hideCashFields: false
  }

};

//validating functions
function vr() { return validationRuntime; }
function vpairs() { return vr().keyPairs; }
function getVPairFieldNames() { return { cg: vpairs().totalFields.cg.slice(0), mm: vpairs().totalFields.mm.slice(0) }; }
function bxMsgs() { return vr().boxMessages }
/** @param {boxName} boxName */function getBoxValidationMessages(boxName) { return bxMsgs()[boxName] || bxMsgs().None }
function msgs() { return vr().messages; }
function states() { return vr().states; }
function getColors() { return vr().states }
/** 
 * @param {pairKey}key
 * @param {total} total
 */
function beh(key, total) { return vr().behavior.shortCircuit.key !== key && vr().behavior.shortCircuit.mmIfZero !== total; }
//boxing functions
/** @param {boxName | "None" | ""} name @returns {boxMode} */
function getboxConfigs(name) {
  var b = /** @type {boxMode} */(boxConfigs[/** @type {boxName}*/(name)]);
  return !b ? boxConfigs.none : /** @type {boxMode} */(boxConfigs[/** @type {boxName}*/(name)]);
}
function getBoxFieldConfigs() { return boxConfigs.hideFields }
function getBoxMeta() { return boxConfigs.hideFields; }
//===============

//valuing functions
/** @param {totalNames} name */function getLines(name) { return lineConfigs[name] || null; }
function getFeeParams() { return lineConfigs.feeCalculations; }
//================

//detailing functions
function getSalaryConfigs() { return calculatorConfigs }
/** @param {flipKey | "salary" | "error"} key*/
function getCalculatorMsg(key) { return calculatorConfigs.calculatorMessages[key] || calculatorConfigs.calculatorMessages.error; }

function getCalcNames() { return calculatorConfigs.calcBaseNames; }
function getSalaryFieldnames() { return calculatorConfigs.salaryFieldNames }
function getStaffField() {
  var staff = getFieldCache("staffTotal");
  if (staff) return staff;
  return null;
};

function getCalculatorName() { return getSalaryConfigs().calcName; }
function getFlipKeys() { return getSalaryConfigs().flipKeys.slice(0) }
function getCalculatorColors() { return getSalaryConfigs().msgColorCodes; }
function getCalcMessages() { return getSalaryConfigs().calculatorMessages }

function getsalaryValidationMsg() { return calculatorConfigs.calculatorMessages.salary }
function getRowMax() { return calculatorConfigs.max }
/** @returns {salaryDetails} */
function getSalaryFieldInputs() {

  /** @type {{ [key: string]: string }} */
  var obj = {};
  var inputbases = detailConfigs.inputBases;
  for (var i in inputbases) obj[i] = "";
  return /**@type {salaryDetails} */(obj);
}
