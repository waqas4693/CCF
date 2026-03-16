const express = require('express')
const router = express.Router()
const { GCP_EMISSIONS_FACTORS, GCP_CLOUD_CONSTANTS } = require('../constants/gcp')
const {
  calculateCompute,
  calculateStorage,
  calculateMemory,
  calculateNetworking,
} = require('../utils/calculations')

/**
 * POST /api/gcp/compute
 * Calculate carbon footprint for GCP compute resources
 */
router.post('/compute', (req, res) => {
  try {
    const {
      region,
      cpuUtilizationAverage,
      vCpuHours,
      minWatts = GCP_CLOUD_CONSTANTS.MIN_WATTS_MEDIAN,
      maxWatts = GCP_CLOUD_CONSTANTS.MAX_WATTS_MEDIAN,
      replicationFactor = 1,
    } = req.body

    if (!region || cpuUtilizationAverage === undefined || !vCpuHours) {
      return res.status(400).json({
        error: 'Missing required fields: region, cpuUtilizationAverage, vCpuHours',
      })
    }

    const pue = GCP_CLOUD_CONSTANTS.getPUE(region)

    const result = calculateCompute({
      cpuUtilizationAverage: cpuUtilizationAverage || GCP_CLOUD_CONSTANTS.AVG_CPU_UTILIZATION_2020,
      vCpuHours,
      minWatts,
      maxWatts,
      powerUsageEffectiveness: pue,
      replicationFactor,
      region,
      emissionsFactors: GCP_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'GCP',
      region,
      service: 'compute',
      ...result,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

/**
 * POST /api/gcp/storage
 * Calculate carbon footprint for GCP storage resources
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
        ? GCP_CLOUD_CONSTANTS.HDDCOEFFICIENT
        : GCP_CLOUD_CONSTANTS.SSDCOEFFICIENT

    const replication =
      replicationFactor ||
      GCP_CLOUD_CONSTANTS.REPLICATION_FACTORS[serviceType] ||
      GCP_CLOUD_CONSTANTS.REPLICATION_FACTORS.DEFAULT

    const pue = GCP_CLOUD_CONSTANTS.getPUE(region)

    const result = calculateStorage({
      terabyteHours,
      coefficient,
      powerUsageEffectiveness: pue,
      replicationFactor: replication,
      region,
      emissionsFactors: GCP_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'GCP',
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
 * POST /api/gcp/memory
 * Calculate carbon footprint for GCP memory resources
 */
router.post('/memory', (req, res) => {
  try {
    const { region, gigabyteHours, replicationFactor = 1 } = req.body

    if (!region || !gigabyteHours) {
      return res.status(400).json({
        error: 'Missing required fields: region, gigabyteHours',
      })
    }

    const pue = GCP_CLOUD_CONSTANTS.getPUE(region)

    const result = calculateMemory({
      gigabyteHours,
      coefficient: GCP_CLOUD_CONSTANTS.MEMORY_COEFFICIENT,
      powerUsageEffectiveness: pue,
      replicationFactor,
      region,
      emissionsFactors: GCP_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'GCP',
      region,
      service: 'memory',
      ...result,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

/**
 * POST /api/gcp/networking
 * Calculate carbon footprint for GCP networking
 */
router.post('/networking', (req, res) => {
  try {
    const { region, gigabytes } = req.body

    if (!region || gigabytes === undefined) {
      return res.status(400).json({
        error: 'Missing required fields: region, gigabytes',
      })
    }

    const pue = GCP_CLOUD_CONSTANTS.getPUE(region)

    const result = calculateNetworking({
      gigabytes,
      coefficient: GCP_CLOUD_CONSTANTS.NETWORKING_COEFFICIENT,
      powerUsageEffectiveness: pue,
      region,
      emissionsFactors: GCP_EMISSIONS_FACTORS,
    })

    res.json({
      cloudProvider: 'GCP',
      region,
      service: 'networking',
      ...result,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
