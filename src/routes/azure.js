const express = require('express')
const router = express.Router()
const { AZURE_EMISSIONS_FACTORS, AZURE_CLOUD_CONSTANTS } = require('../constants/azure')
const {
  calculateCompute,
  calculateStorage,
  calculateMemory,
  calculateNetworking,
} = require('../utils/calculations')

/**
 * POST /api/azure/compute
 * Calculate carbon footprint for Azure compute resources
 */
router.post('/compute', (req, res) => {
  try {
    const {
      region,
      cpuUtilizationAverage,
      vCpuHours,
      minWatts = AZURE_CLOUD_CONSTANTS.MIN_WATTS_AVG,
      maxWatts = AZURE_CLOUD_CONSTANTS.MAX_WATTS_AVG,
      replicationFactor = 1,
    } = req.body

    if (!region || cpuUtilizationAverage === undefined || !vCpuHours) {
      return res.status(400).json({
        error: 'Missing required fields: region, cpuUtilizationAverage, vCpuHours',
      })
    }

    const result = calculateCompute({
      cpuUtilizationAverage: cpuUtilizationAverage || AZURE_CLOUD_CONSTANTS.AVG_CPU_UTILIZATION_2020,
      vCpuHours,
      minWatts,
      maxWatts,
      powerUsageEffectiveness: AZURE_CLOUD_CONSTANTS.PUE_AVG,
      replicationFactor,
      region,
      emissionsFactors: AZURE_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'Azure',
      region,
      service: 'compute',
      ...result,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

/**
 * POST /api/azure/storage
 * Calculate carbon footprint for Azure storage resources
 */
router.post('/storage', (req, res) => {
  try {
    const {
      region,
      terabyteHours,
      storageType = 'SSD',
      serviceType = 'DEFAULT',
      replicationFactor,
    } = req.body

    if (!region || !terabyteHours) {
      return res.status(400).json({
        error: 'Missing required fields: region, terabyteHours',
      })
    }

    const coefficient =
      storageType.toUpperCase() === 'HDD'
        ? AZURE_CLOUD_CONSTANTS.HDDCOEFFICIENT
        : AZURE_CLOUD_CONSTANTS.SSDCOEFFICIENT

    const replication =
      replicationFactor ||
      AZURE_CLOUD_CONSTANTS.REPLICATION_FACTORS[serviceType] ||
      AZURE_CLOUD_CONSTANTS.REPLICATION_FACTORS.DEFAULT

    const result = calculateStorage({
      terabyteHours,
      coefficient,
      powerUsageEffectiveness: AZURE_CLOUD_CONSTANTS.PUE_AVG,
      replicationFactor: replication,
      region,
      emissionsFactors: AZURE_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'Azure',
      region,
      service: 'storage',
      storageType,
      ...result,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

/**
 * POST /api/azure/memory
 * Calculate carbon footprint for Azure memory resources
 */
router.post('/memory', (req, res) => {
  try {
    const { region, gigabyteHours, replicationFactor = 1 } = req.body

    if (!region || !gigabyteHours) {
      return res.status(400).json({
        error: 'Missing required fields: region, gigabyteHours',
      })
    }

    const result = calculateMemory({
      gigabyteHours,
      coefficient: AZURE_CLOUD_CONSTANTS.MEMORY_COEFFICIENT,
      powerUsageEffectiveness: AZURE_CLOUD_CONSTANTS.PUE_AVG,
      replicationFactor,
      region,
      emissionsFactors: AZURE_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'Azure',
      region,
      service: 'memory',
      ...result,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

/**
 * POST /api/azure/networking
 * Calculate carbon footprint for Azure networking
 */
router.post('/networking', (req, res) => {
  try {
    const { region, gigabytes } = req.body

    if (!region || gigabytes === undefined) {
      return res.status(400).json({
        error: 'Missing required fields: region, gigabytes',
      })
    }

    const result = calculateNetworking({
      gigabytes,
      coefficient: AZURE_CLOUD_CONSTANTS.NETWORKING_COEFFICIENT,
      powerUsageEffectiveness: AZURE_CLOUD_CONSTANTS.PUE_AVG,
      region,
      emissionsFactors: AZURE_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'Azure',
      region,
      service: 'networking',
      ...result,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
