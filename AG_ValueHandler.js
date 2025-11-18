
//@ts-check
//====AG VALUE HANDLER====

//VALUE HANDLER
/**
 * 
 * @param {totalConfig} config 
 * @param {total} total 
 * @returns {valueObj}
 */
function valueHandler(config, total) {
  var value = !config.canDeobligate && floatizer(total) <= 0 ? 0 : Math.round(floatizer(total));
  var feeConfig = getFeeParams();
  var ten = Math.max(0, (value * feeConfig.ten));
  var two = Math.max(0, (value * feeConfig.two));
  var tentwo = Math.max(0, (value * feeConfig.tentwo));
  var msg = config.type === "income" ? [tentwo, "None", (value + tentwo)] : [ten, two, (value + ten + two)];

  if (!getActiveBox().hasFees || floatizer(total) <= 0) {
    msg[2] = value;
    log("Calculating Internal Fees and Grand for " + config.name, msg.join(" "));
    return /** @type {valueObj}*/({ fee1: 0, fee2: 0, grand: value });
  }

  log("Calculating Internal Fees and Grand for " + config.name, msg.join(" "));

  return config.type === "income" ?
    { fee1: tentwo, fee2: -1, grand: Math.round(value + (ten + two)) }
    : { fee1: ten, fee2: two, grand: Math.round(value + (ten + two)) }
}

