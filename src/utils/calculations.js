// Calculation utilities based on CCF core estimators

/**
 * Estimate CO2 emissions from kilowatt hours
 * @param {number} kilowattHours - Energy consumption in kWh
 * @param {string} region - Cloud region
 * @param {Object} emissionsFactors - Emission factors by region
 * @returns {number} CO2e in metric tons
 */
function estimateCo2(kilowattHours, region, emissionsFactors) {
  const emissionFactor = emissionsFactors[region] || emissionsFactors['Unknown'] || 0
  return kilowattHours * emissionFactor
}

/**
 * Calculate compute energy consumption and CO2
 * Formula: (minWatts + (cpuUtilization/100) * (maxWatts - minWatts)) * vCpuHours * PUE * replicationFactor / 1000
 * @param {Object} params - Compute parameters
 * @returns {Object} { kilowattHours, co2e }
 */
function calculateCompute(params) {
  const {
    cpuUtilizationAverage,
    vCpuHours,
    minWatts,
    maxWatts,
    powerUsageEffectiveness,
    replicationFactor = 1,
    region,
    emissionsFactors,
  } = params

  // Calculate average watts based on CPU utilization
  const averageWatts = minWatts + (cpuUtilizationAverage / 100) * (maxWatts - minWatts)

  // Calculate kilowatt hours
  const kilowattHours = (averageWatts * vCpuHours * powerUsageEffectiveness * replicationFactor) / 1000

  // Calculate CO2 emissions
  const co2e = estimateCo2(kilowattHours, region, emissionsFactors)

  return {
    kilowattHours,
    co2e,
  }
}

/**
 * Calculate storage energy consumption and CO2
 * Formula: (terabyteHours * coefficient * PUE * replicationFactor) / 1000
 * @param {Object} params - Storage parameters
 * @returns {Object} { kilowattHours, co2e }
 */
function calculateStorage(params) {
  const {
    terabyteHours,
    coefficient, // SSD or HDD coefficient
    powerUsageEffectiveness,
    replicationFactor = 1,
    region,
    emissionsFactors,
  } = params

  // Calculate kilowatt hours
  const kilowattHours = (terabyteHours * coefficient * powerUsageEffectiveness * replicationFactor) / 1000

  // Calculate CO2 emissions
  const co2e = estimateCo2(kilowattHours, region, emissionsFactors)

  return {
    kilowattHours,
    co2e,
  }
}

/**
 * Calculate memory energy consumption and CO2
 * Formula: gigabyteHours * coefficient * PUE * replicationFactor
 * @param {Object} params - Memory parameters
 * @returns {Object} { kilowattHours, co2e }
 */
function calculateMemory(params) {
  const {
    gigabyteHours,
    coefficient,
    powerUsageEffectiveness,
    replicationFactor = 1,
    region,
    emissionsFactors,
  } = params

  // Calculate kilowatt hours
  const kilowattHours = gigabyteHours * coefficient * powerUsageEffectiveness * replicationFactor

  // Calculate CO2 emissions
  const co2e = estimateCo2(kilowattHours, region, emissionsFactors)

  return {
    kilowattHours,
    co2e,
  }
}

/**
 * Calculate networking energy consumption and CO2
 * Formula: gigabytes * coefficient * PUE
 * @param {Object} params - Networking parameters
 * @returns {Object} { kilowattHours, co2e }
 */
function calculateNetworking(params) {
  const {
    gigabytes,
    coefficient,
    powerUsageEffectiveness,
    region,
    emissionsFactors,
  } = params

  // Calculate kilowatt hours
  const kilowattHours = gigabytes * coefficient * powerUsageEffectiveness

  // Calculate CO2 emissions
  const co2e = estimateCo2(kilowattHours, region, emissionsFactors)

  return {
    kilowattHours,
    co2e,
  }
}

module.exports = {
  calculateCompute,
  calculateStorage,
  calculateMemory,
  calculateNetworking,
  estimateCo2,
}
