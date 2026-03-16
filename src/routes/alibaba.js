const express = require('express')
const router = express.Router()
const { ALI_EMISSIONS_FACTORS, ALI_CLOUD_CONSTANTS } = require('../constants/alibaba')
const {
  calculateCompute,
  calculateStorage,
  calculateMemory,
  calculateNetworking,
} = require('../utils/calculations')

/**
 * POST /api/alibaba/compute
 * Calculate carbon footprint for Alibaba Cloud compute resources
 */
router.post('/compute', (req, res) => {
  try {
    const {
      region,
      cpuUtilizationAverage,
      vCpuHours,
      minWatts = ALI_CLOUD_CONSTANTS.MIN_WATTS_AVG,
      maxWatts = ALI_CLOUD_CONSTANTS.MAX_WATTS_AVG,
      replicationFactor = 1,
    } = req.body

    if (!region || cpuUtilizationAverage === undefined || !vCpuHours) {
      return res.status(400).json({
        error: 'Missing required fields: region, cpuUtilizationAverage, vCpuHours',
      })
    }

    const pue = ALI_CLOUD_CONSTANTS.getPUE(region)

    const result = calculateCompute({
      cpuUtilizationAverage: cpuUtilizationAverage || ALI_CLOUD_CONSTANTS.AVG_CPU_UTILIZATION_2020,
      vCpuHours,
      minWatts,
      maxWatts,
      powerUsageEffectiveness: pue,
      replicationFactor,
      region,
      emissionsFactors: ALI_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'Alibaba',
      region,
      service: 'compute',
      ...result,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

/**
 * POST /api/alibaba/storage
 * Calculate carbon footprint for Alibaba Cloud storage resources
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
        ? ALI_CLOUD_CONSTANTS.HDDCOEFFICIENT
        : ALI_CLOUD_CONSTANTS.SSDCOEFFICIENT

    const replication =
      replicationFactor ||
      ALI_CLOUD_CONSTANTS.REPLICATION_FACTORS[serviceType] ||
      ALI_CLOUD_CONSTANTS.REPLICATION_FACTORS.DEFAULT

    const pue = ALI_CLOUD_CONSTANTS.getPUE(region)

    const result = calculateStorage({
      terabyteHours,
      coefficient,
      powerUsageEffectiveness: pue,
      replicationFactor: replication,
      region,
      emissionsFactors: ALI_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'Alibaba',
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
 * POST /api/alibaba/memory
 * Calculate carbon footprint for Alibaba Cloud memory resources
 */
router.post('/memory', (req, res) => {
  try {
    const { region, gigabyteHours, replicationFactor = 1 } = req.body

    if (!region || !gigabyteHours) {
      return res.status(400).json({
        error: 'Missing required fields: region, gigabyteHours',
      })
    }

    const pue = ALI_CLOUD_CONSTANTS.getPUE(region)

    const result = calculateMemory({
      gigabyteHours,
      coefficient: ALI_CLOUD_CONSTANTS.MEMORY_COEFFICIENT,
      powerUsageEffectiveness: pue,
      replicationFactor,
      region,
      emissionsFactors: ALI_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'Alibaba',
      region,
      service: 'memory',
      ...result,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

/**
 * POST /api/alibaba/networking
 * Calculate carbon footprint for Alibaba Cloud networking
 */
router.post('/networking', (req, res) => {
  try {
    const { region, gigabytes } = req.body

    if (!region || gigabytes === undefined) {
      return res.status(400).json({
        error: 'Missing required fields: region, gigabytes',
      })
    }

    const pue = ALI_CLOUD_CONSTANTS.getPUE(region)

    const result = calculateNetworking({
      gigabytes,
      coefficient: ALI_CLOUD_CONSTANTS.NETWORKING_COEFFICIENT,
      powerUsageEffectiveness: pue,
      region,
      emissionsFactors: ALI_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'Alibaba',
      region,
      service: 'networking',
      ...result,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
