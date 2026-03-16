const express = require('express')
const cors = require('cors')

const awsRoutes = require('./routes/aws')
const azureRoutes = require('./routes/azure')
const gcpRoutes = require('./routes/gcp')
const alibabaRoutes = require('./routes/alibaba')

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json())

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'CCF APIs are running' })
})

// API routes
app.use('/api/aws', awsRoutes)
app.use('/api/azure', azureRoutes)
app.use('/api/gcp', gcpRoutes)
app.use('/api/alibaba', alibabaRoutes)

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Cloud Carbon Footprint APIs',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      aws: {
        compute: 'POST /api/aws/compute',
        storage: 'POST /api/aws/storage',
        memory: 'POST /api/aws/memory',
        networking: 'POST /api/aws/networking',
      },
      azure: {
        compute: 'POST /api/azure/compute',
        storage: 'POST /api/azure/storage',
        memory: 'POST /api/azure/memory',
        networking: 'POST /api/azure/networking',
      },
      gcp: {
        compute: 'POST /api/gcp/compute',
        storage: 'POST /api/gcp/storage',
        memory: 'POST /api/gcp/memory',
        networking: 'POST /api/gcp/networking',
      },
      alibaba: {
        compute: 'POST /api/alibaba/compute',
        storage: 'POST /api/alibaba/storage',
        memory: 'POST /api/alibaba/memory',
        networking: 'POST /api/alibaba/networking',
      },
    },
  })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Something went wrong!' })
})

app.listen(PORT, () => {
  console.log(`CCF APIs server is running on port ${PORT}`)
  console.log(`Health check: http://localhost:${PORT}/health`)
  console.log(`API documentation: http://localhost:${PORT}/`)
})
