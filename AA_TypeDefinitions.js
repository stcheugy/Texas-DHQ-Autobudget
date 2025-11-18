/* ===========================
   CORE SYSTEM TYPES
   =========================== */

/**
 * Buffer system state tracker
 * @typedef {Object.<string, "Enter" | "Exit" | "Complete">} BufferState
 */

/**
 * Buffer field names (the 4 total fields we track)
 * @typedef {"icTotal" | "imTotal" | "geTotal" | "meTotal" | "box"} BufferName
 */

/**
 * Buffer system return interface
 * @typedef {Object} bufferReturns
 * @property {number} max - Maximum stack depth
 * @property {function(BufferName): boolean} isInBuffer - Check if field is in buffer
 * @property {function(BufferName | "reset"): boolean} check - Enter buffer or reset
 * @property {function(BufferName): boolean} complete - Mark field as complete
 * @property {function(): {state: BufferState, stack: string[], depth: number, max: number}} getState - Get current state
 */

/* ===========================
   CALCULATION & FEE TYPES
   =========================== */

/**
 * Fee calculation parameters
 * @typedef {Object} feeCalculations
 * @property {{fee1: number, fee2: number, grand: number}} obj - Default fee object
 * @property {number} ten - 10% administrative fee rate
 * @property {number} two - 1.8% processing fee rate
 * @property {number} tentwo - Combined fee rate (11.8%)
 * @property {string[]} income - Income field names
 * @property {string[]} expense - Expense field names
 * @property {boolean} normal - Normal mode flag
 * @property {boolean} neg - Negative mode flag
 * @property {string[]} box - Box mode field names
 */

/**
 * Calculated fee values
 * @typedef {Object} valueObj
 * @property {number} fee1 - First fee amount (10% or 11.8%)
 * @property {number} fee2 - Second fee amount (1.8% or -1 for income)
 * @property {number} grand - Grand total with fees
 */

/**
 * Line configuration metadata
 * @typedef {Object} nameCount
 * @property {string} name - Base field name (e.g., "inCash")
 * @property {number} count - Number of indexed rows
 */

/**
 * Sub-function execution flags
 * @typedef {Object} subFunctions
 * @property {boolean} runLines - Execute line summation
 * @property {boolean} runInputs - Execute input multiplication
 * @property {boolean} calculateSalary - Execute salary calculation
 */

/**
 * Fee field name mapping
 * @typedef {Object} tentwoGrand
 * @property {string} fee1 - First fee field name
 * @property {"skip" | string} fee2 - Second fee field name or skip
 * @property {string} grand - Grand total field name
 */

/**
 * Negative/deobligation configuration
 * @typedef {Object} negativeConfig
 * @property {totalNames} sibling - Paired total field
 * @property {string} negField - Negative value field name
 */

/**
 * Complete line configuration
 * @typedef {Object} totalConfig
 * @property {totalNames} name - Total field name
 * @property {"cg" | "mm"} key - Validation pair key
 * @property {"income" | "expense"} type - Field type
 * @property {nameCount} line - Line field configuration
 * @property {subFunctions} subFunctions - Execution flags
 * @property {tentwoGrand} tentwoGrand - Fee field mapping
 * @property {boolean} hasFees - Whether fees apply
 * @property {boolean} canDeobligate - Whether negative allowed
 * @property {negativeConfig} negative - Deobligation config
 * @property {string[]} guardedby - Guard names that protect this field
 * @property {boolean} validate - Whether to validate
 */

/**
 * All line configurations
 * @typedef {Object} allLineConfigs
 * @property {feeCalculations} feeCalculations - Fee calculation parameters
 * @property {totalConfig} icTotal - Income cash configuration
 * @property {totalConfig} imTotal - Income match configuration
 * @property {totalConfig} geTotal - Grant expense configuration
 * @property {totalConfig} meTotal - Match expense configuration
 */

/* ===========================
   CALCULATOR / SALARY TYPES
   =========================== */

/**
 * Salary field name mapping
 * @typedef {Object} salaryFeilds
 * @property {string[]} salary - Salary field names
 * @property {string[]} fringe - Fringe field names
 */

/**
 * 
 * @typedef {Object} Amounts
 * @property {number} budget
 * @property {number} detail
 * @typedef {Object} amountObj
 * @property {Amounts} salary
 * @property {Amounts} fringe
 */
/**
 * @typedef {Object} evals 
 * @property {boolean} eval
 * @property {number} difference
 * 
 * @typedef {Object} evaluationObj
 * @property {evals} salary
 * @property {evals} fringe
 */

/**
 * Salary field name object (for budget fields)
 * @typedef {Object} salaryNameObj
 * @property {string[]} salary - Salary field names
 * @property {string[]} fringe - Fringe field names
 */

/**
 * Calculator message codes
 * @typedef {Object} msgColorCodes
 * @property {stateKey} off - Off state color code
 * @property {stateKey} on - On state color code
 * @property {stateKey} breach - Breach state color code
 * @property {stateKey} salary - Salary error color code
 */

/**
 * Calculator messages
 * @typedef {Object} calculatorMessages
 * @property {string} error - Error message
 * @property {string} salary - Salary validation message
 * @property {string} breach - Max breach message
 * @property {string} off - Calculator off message
 * @property {string} on - Calculator on message
 */

/**
 * Complete calculator configuration
 * @typedef {Object} allCalculatorConfigs
 * @property {number} max - Maximum staff rows
 * @property {salaryFeilds} salaryFieldNames - Salary field names
 * @property {calculatorMessages} calculatorMessages - Calculator messages
 * @property {msgColorCodes} msgColorCodes - Message color codes
 * @property {string} calcName - Calculator field name
 * @property {string} staffName - Staff total field name
 * @property {string[]} calcBaseNames - Base field names for rows
 * @property {number} rowLength - Number of fields per row
 * @property {string[]} flipKeys - Valid flip key values
 * @property {string[]} resultNames - Result field names
 * @property {string[]} questionText - Question labels
 */

/**
 * Salary detail input fields
 * @typedef {Object} salaryDetails
 * @property {string} calcQuant - Quantity
 * @property {string} newExist - New or existing
 * @property {string} fullPart - Full or part time
 * @property {string} jobTitle - Job title
 * @property {string} timePercent - Time percentage
 * @property {string} calcSalary - Salary amount
 * @property {string} calcFringe - Fringe amount
 */

/**
 * Salary detail object (any type for flexibility)
 * @typedef {Object} salaryDetailObj
 * @property {string | any} calcQuant
 * @property {string | any} newExist
 * @property {string | any} fullPart
 * @property {string | any} jobTitle
 * @property {string | any} timePercent
 * @property {string | any} calcSalary
 * @property {string | any} calcFringe
 */

/**
 * Number notation configuration
 * @typedef {Object} notation
 * @property {Object} breach - Breach flags
 * @property {boolean} breach.isZero - Is zero
 * @property {boolean} breach.isOver99 - Over 99
 * @property {boolean} breach.isNegative - Is negative
 * @property {Object.<number, string>} ones - Single digits
 * @property {Object.<number, string>} teens - Teen numbers
 * @property {Object.<number, string>} tens - Tens place
 */

/**
 * Detail configuration
 * @typedef {Object} allDetailConfigs
 * @property {salaryDetailObj} inputBases - Input base fields
 * @property {string[]} resultNames - Result field names
 * @property {string[]} questionText - Question text
 * @property {notation} notation - Number notation
 */

/* ===========================
   VALIDATION TYPES
   =========================== */

/**
 * Color definition
 * @typedef {[string, number, number, number]} colorSwatch
 */

/**
 * Color pair
 * @typedef {Object} colorDef
 * @property {colorSwatch} fill - Fill color
 * @property {colorSwatch} text - Text color
 */

/**
 * Validation state colors
 * @typedef {Object} globalStates
 * @property {colorDef} idle - Idle/zero state
 * @property {colorDef} unbalance - Unbalanced state
 * @property {colorDef} balance - Balanced state
 * @property {colorDef} boxMode - Box mode state
 * @property {colorDef} deobligation - Deobligation state
 * @property {colorDef} salary - Salary error state
 * @property {colorDef} error - Critical error state
 * @property {colorDef} negError - Deobligation Error State
 */

/**
 * Validation messages
 * @typedef {Object} budgetMsg
 * @property {string[]} cg - Cash/Grant messages
 * @property {string[]} mm - Match/Match messages
 * @property {string[]} errorMsg - Error messages
 * @property {string[]} idle - Idle messages
 * @property {string[]} balance - Balance messages
 * @property {string[]} unbalance - Unbalance messages
 * @property {string[]} pdr - Per diem messages
 * @property {string[]} neg - Negative/deobligation messages
 * @property {string[]} salary - Salary error messages
 * @property {string[]} negError - Negative error messages
 */

/**
 * Box validation messages
 * @typedef {Object} validationBoxConfig
 * @property {string} preValidationMsg - Pre-validation message
 * @property {string | null} validationHeadMsg - Validation header message
 */

/**
 * All box validation messages
 * @typedef {Object} boxMessages
 * @property {validationBoxConfig} pdrBox - Per diem messages
 * @property {validationBoxConfig} gikBox - Gifts-in-kind messages
 * @property {validationBoxConfig} alotBox - Allotment messages
 * @property {validationBoxConfig} exBox - Exemption messages
 * @property {validationBoxConfig} None - No box messages
 */

/**
 * Validation pair keys
 * @typedef {Object} pairKeys
 * @property {{key: "cg", label: string, fields: string[]}} cg - Cash/Grant pair
 * @property {{key: "mm", label: string, fields: string[]}} mm - Match pair
 * @property {{cg: string[], mm: string[]}} totalFields - Total field names
 */

/**
 * Complete validation configuration
 * @typedef {Object} allValidationConfigs
 * @property {pairKeys} keyPairs - Validation pair keys
 * @property {boxMessages} boxMessages - Box validation messages
 * @property {budgetMsg} messages - Validation messages
 * @property {globalStates} states - Color states
 * @property {Object} behavior - Behavior flags
 * @property {Object} behavior.shortCircuit - Short circuit config
 * @property {string} behavior.shortCircuit.key - Short circuit key
 * @property {number} behavior.shortCircuit.mmIfZero - MM zero threshold
 * @property {Object} behavior.box - Box behavior config
 * @property {boolean} behavior.box.pdrUsesDeobligationMsg - PDR uses deobligation message
 */

/**
 * Validation result
 * @typedef {Object} validation
 * @property {string} msg - Validation message
 * @property {colorSwatch} fill - Fill color
 * @property {colorSwatch} text - Text color
 * @property {stateKey | "isNegError" | null} code - State code
 */

/**
 * Field pair validation results
 * @typedef {Object} validPairs
 * @property {"cg" | "mm"} pairKey - Pair key
 * @property {number[]} values - Field values
 * @property {boolean} isEqual - Values match
 * @property {boolean} isValid - Validation passed
 * @property {boolean} isNeg - Has negative values
 * @property {boolean} isBox - Box mode active
 * @property {boolean} isZero - All values zero
 */

/**
 * Both validation pair results
 * @typedef {Object} validationPairResults
 * @property {validPairs} cg - Cash/Grant results
 * @property {validPairs} mm - Match results
 */

/**
 * Validation action argument
 * @typedef {Object} actionArg
 * @property {"deobligate" | "box" | "pdrBox" | "zero" | "passive" | "isNegError"} action - Action type
 * @property {any} value - Action value
 */

/* ===========================
   BOX MODE TYPES
   =========================== */

/**
 * Box field visibility configuration
 * @typedef {Object} showOrHideFields
 * @property {number} max - Max fields
 * @property {{name: string, end: number}} input - Input fields
 * @property {{name: string, end: number}} text - Text fields
 * @property {{name: string, end: number}} inCash - Cash fields
 */

/**
 * Box mode configuration
 * @typedef {Object} boxMode
 * @property {boxName | "None"} boxName - Box name
 * @property {string} label - Display label
 * @property {number} count - Number of fields
 * @property {string[]} fieldText - Field labels
 * @property {boolean | null} isNonMon - Is non-monetary
 * @property {boolean | null} hasFees - Has fees
 * @property {boolean | null} canDeobligate - Can deobligate
 * @property {boolean | null} hasSibling - Has sibling
 * @property {boolean} hideFields - Hide box fields
 * @property {boolean} hideCashFields - Hide cash fields
 */

/**
 * All box configurations
 * @typedef {Object} allBoxConfigs
 * @property {showOrHideFields} hideFields - Field visibility config
 * @property {boxMode} pdrBox - Per diem config
 * @property {boxMode} gikBox - Gifts-in-kind config
 * @property {boxMode} alotBox - Allotment config
 * @property {boxMode} exBox - Exemption config
 * @property {boxMode} none - No box config
 */

/* ===========================
   NAME/VALUE MAPPING TYPES
   =========================== */

/**
 * Name-value fee pair
 * @typedef {Object} nvfeeKeys
 * @property {"skip" | string} name - Field name
 * @property {number} value - Field value
 */

/**
 * Name-value grand pair
 * @typedef {Object} nvGrandKey
 * @property {string} name - Field name
 * @property {number} value - Field value
 */

/**
 * Complete name-value object
 * @typedef {Object} nameValueObject
 * @property {nvfeeKeys} fee1 - First fee
 * @property {nvfeeKeys} fee2 - Second fee
 * @property {nvGrandKey} grand - Grand total
 */

/**
 * Field name object
 * @typedef {Object} allFieldNames
 * @property {{fee1: string, fee2: string, grand: string}} icTotal
 * @property {{fee1: string, fee2: string, grand: string}} imTotal
 * @property {{fee1: string, fee2: string, grand: string}} geTotal
 * @property {{fee1: string, fee2: string, grand: string}} meTotal
 */

/**
 * Total closure action object
 * @typedef {Object} totalClosureAction
 * @property {"icTotal" | "imTotal" | "geTotal" | "meTotal" | "reset" | "get"} action - Action type
 * @property {number | any} value - Value to set or get
 */

/**
 * Total pairs storage object
 * @typedef {Object} totalPairs
 * @property {number} icTotal - Income cash total
 * @property {number} imTotal - Income match total
 * @property {number} geTotal - Grant expense total
 * @property {number} meTotal - Match expense total
 */

/* ===========================
   TYPE ALIASES & ENUMS
   =========================== */

/**
 * @typedef {"icTotal" | "imTotal" | "geTotal" | "meTotal"} totalNames
 * @typedef {["icTotal","imTotal","geTotal","meTotal"]} allTotalNames
 * @typedef {"cg" | "mm"} pairKey
 * @typedef {"pdrBox" | "gikBox" | "alotBox" | "exBox"} boxName
 * @typedef {["pdrBox", "gikBox", "alotBox", "exBox"]} allBoxNames
 * @typedef {"balance" | "unbalance" | "idle" | "deobligation" | "salary" | "boxMode" | "error"} stateKey
 * @typedef {["balance", "unbalance", "idle", "deobligation", "salary", "boxMode", "error"]} stateKeys
 * @typedef {"seq" | "box" | "calc" | "staff" | "result" | "validate"} guardName
 * @typedef {["seq", "box", "calc", "staff", "result", "validate"]} guardKeys
 * @typedef {"breach" | "on" | "off"} flipKey
 * @typedef {number} total
 * @typedef {number} grand
 * @typedef {any[] | null} cacheHandlerReturns
 * @typedef {{name: string, value: any}} FieldUpdate
 * @typedef {{name: string, fill: colorSwatch, text: colorSwatch}} ColorUpdate
 */