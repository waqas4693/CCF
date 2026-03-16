const express = require('express')
const router = express.Router()
const { AWS_EMISSIONS_FACTORS, AWS_CLOUD_CONSTANTS } = require('../constants/aws')
const {
  calculateCompute,
  calculateStorage,
  calculateMemory,
  calculateNetworking,
} = require('../utils/calculations')

/**
 * POST /api/aws/compute
 * Calculate carbon footprint for AWS compute resources
 * Body: {
 *   region: string,
 *   cpuUtilizationAverage: number (0-100),
 *   vCpuHours: number,
 *   minWatts?: number (optional, defaults to AWS_CLOUD_CONSTANTS.MIN_WATTS_AVG),
 *   maxWatts?: number (optional, defaults to AWS_CLOUD_CONSTANTS.MAX_WATTS_AVG),
 *   replicationFactor?: number (optional, defaults to 1)
 * }
 */
router.post('/compute', (req, res) => {
  try {
    const {
      region,
      cpuUtilizationAverage,
      vCpuHours,
      minWatts = AWS_CLOUD_CONSTANTS.MIN_WATTS_AVG,
      maxWatts = AWS_CLOUD_CONSTANTS.MAX_WATTS_AVG,
      replicationFactor = 1,
    } = req.body

    if (!region || cpuUtilizationAverage === undefined || !vCpuHours) {
      return res.status(400).json({
        error: 'Missing required fields: region, cpuUtilizationAverage, vCpuHours',
      })
    }

    const result = calculateCompute({
      cpuUtilizationAverage: cpuUtilizationAverage || AWS_CLOUD_CONSTANTS.AVG_CPU_UTILIZATION_2020,
      vCpuHours,
      minWatts,
      maxWatts,
      powerUsageEffectiveness: AWS_CLOUD_CONSTANTS.PUE_AVG,
      replicationFactor,
      region,
      emissionsFactors: AWS_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'AWS',
      region,
      service: 'compute',
      ...result,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

/**
 * POST /api/aws/storage
 * Calculate carbon footprint for AWS storage resources
 * Body: {
 *   region: string,
 *   terabyteHours: number,
 *   storageType: 'SSD' | 'HDD',
 *   replicationFactor?: number (optional, uses AWS defaults based on service type)
 * }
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
        ? AWS_CLOUD_CONSTANTS.HDDCOEFFICIENT
        : AWS_CLOUD_CONSTANTS.SSDCOEFFICIENT

    const replication =
      replicationFactor ||
      AWS_CLOUD_CONSTANTS.REPLICATION_FACTORS[serviceType] ||
      AWS_CLOUD_CONSTANTS.REPLICATION_FACTORS.DEFAULT

    const result = calculateStorage({
      terabyteHours,
      coefficient,
      powerUsageEffectiveness: AWS_CLOUD_CONSTANTS.PUE_AVG,
      replicationFactor: replication,
      region,
      emissionsFactors: AWS_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'AWS',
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
 * POST /api/aws/memory
 * Calculate carbon footprint for AWS memory resources
 * Body: {
 *   region: string,
 *   gigabyteHours: number,
 *   replicationFactor?: number (optional, defaults to 1)
 * }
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
      coefficient: AWS_CLOUD_CONSTANTS.MEMORY_COEFFICIENT,
      powerUsageEffectiveness: AWS_CLOUD_CONSTANTS.PUE_AVG,
      replicationFactor,
      region,
      emissionsFactors: AWS_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'AWS',
      region,
      service: 'memory',
      ...result,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

/**
 * POST /api/aws/networking
 * Calculate carbon footprint for AWS networking
 * Body: {
 *   region: string,
 *   gigabytes: number
 * }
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
      coefficient: AWS_CLOUD_CONSTANTS.NETWORKING_COEFFICIENT,
      powerUsageEffectiveness: AWS_CLOUD_CONSTANTS.PUE_AVG,
      region,
      emissionsFactors: AWS_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'AWS',
      region,
      service: 'networking',
      ...result,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
