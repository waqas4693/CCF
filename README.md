# Cloud Carbon Footprint APIs

A minimalistic Node.js API service that calculates carbon footprint (CO2e) for cloud resources hosted on AWS, Azure, GCP, and Alibaba Cloud. This API uses the emission factors and calculation methods from the Cloud Carbon Footprint (CCF) project.

## Features

- Calculate carbon footprint for compute, storage, memory, and networking resources
- Support for AWS, Azure, GCP, and Alibaba Cloud
- Uses region-specific emission factors
- Simple REST API endpoints

## Installation

```bash
cd "CCF APIs"
npm install
```

## Running the Server

```bash
# Production mode
npm start

# Development mode (with auto-reload)
npm run dev
```

The server will start on port 3000 by default. You can change this by setting the `PORT` environment variable.

## API Endpoints

### Health Check

```
GET /health
```

Returns the health status of the API.

### Root Endpoint

```
GET /
```

Returns API documentation with available endpoints.

### AWS Endpoints

#### Compute
```
POST /api/aws/compute
```

**Request Body:**
```json
{
  "region": "us-east-1",
  "cpuUtilizationAverage": 50,
  "vCpuHours": 100,
  "minWatts": 0.74,
  "maxWatts": 3.5,
  "replicationFactor": 1
}
```

**Response:**
```json
{
  "cloudProvider": "AWS",
  "region": "us-east-1",
  "service": "compute",
  "kilowattHours": 0.21375,
  "co2e": 0.0000811
}
```

#### Storage
```
POST /api/aws/storage
```

**Request Body:**
```json
{
  "region": "us-east-1",
  "terabyteHours": 1000,
  "storageType": "SSD",
  "serviceType": "S3",
  "replicationFactor": 6
}
```

#### Memory
```
POST /api/aws/memory
```

**Request Body:**
```json
{
  "region": "us-east-1",
  "gigabyteHours": 1000,
  "replicationFactor": 1
}
```

#### Networking
```
POST /api/aws/networking
```

**Request Body:**
```json
{
  "region": "us-east-1",
  "gigabytes": 1000
}
```

### Azure Endpoints

All Azure endpoints follow the same pattern as AWS:
- `POST /api/azure/compute`
- `POST /api/azure/storage`
- `POST /api/azure/memory`
- `POST /api/azure/networking`

**Note:** Azure region names use Azure's naming convention (e.g., `eastus`, `westeurope`).

### GCP Endpoints

All GCP endpoints follow the same pattern as AWS:
- `POST /api/gcp/compute`
- `POST /api/gcp/storage`
- `POST /api/gcp/memory`
- `POST /api/gcp/networking`

**Note:** GCP uses region-specific PUE values when available.

### Alibaba Cloud Endpoints

All Alibaba endpoints follow the same pattern as AWS:
- `POST /api/alibaba/compute`
- `POST /api/alibaba/storage`
- `POST /api/alibaba/memory`
- `POST /api/alibaba/networking`

## Request Parameters

### Compute
- `region` (required): Cloud region identifier
- `cpuUtilizationAverage` (required): Average CPU utilization percentage (0-100)
- `vCpuHours` (required): Number of vCPU hours
- `minWatts` (optional): Minimum watts (defaults to provider average)
- `maxWatts` (optional): Maximum watts (defaults to provider average)
- `replicationFactor` (optional): Replication factor (defaults to 1)

### Storage
- `region` (required): Cloud region identifier
- `terabyteHours` (required): Number of terabyte hours
- `storageType` (optional): "SSD" or "HDD" (defaults to "SSD")
- `serviceType` (optional): Service type for replication factor lookup
- `replicationFactor` (optional): Override replication factor

### Memory
- `region` (required): Cloud region identifier
- `gigabyteHours` (required): Number of gigabyte hours
- `replicationFactor` (optional): Replication factor (defaults to 1)

### Networking
- `region` (required): Cloud region identifier
- `gigabytes` (required): Number of gigabytes transferred

## Response Format

All endpoints return a JSON response with:
- `cloudProvider`: Cloud provider name
- `region`: Region used for calculation
- `service`: Service type (compute, storage, memory, networking)
- `kilowattHours`: Estimated energy consumption in kWh
- `co2e`: Estimated CO2 equivalent in metric tons

## Supported Regions

### AWS
- All major AWS regions (us-east-1, eu-west-1, ap-southeast-1, etc.)
- See `src/constants/aws.js` for complete list

### Azure
- All major Azure regions (eastus, westeurope, etc.)
- See `src/constants/azure.js` for complete list

### GCP
- All major GCP regions (us-central1, europe-west1, etc.)
- See `src/constants/gcp.js` for complete list

### Alibaba Cloud
- All major Alibaba regions (cn-hangzhou, cn-beijing, etc.)
- See `src/constants/alibaba.js` for complete list

## Calculation Methods

The API uses the same calculation methods as the Cloud Carbon Footprint project:

- **Compute**: Energy = (minWatts + (cpuUtilization/100) * (maxWatts - minWatts)) * vCpuHours * PUE * replicationFactor / 1000
- **Storage**: Energy = (terabyteHours * coefficient * PUE * replicationFactor) / 1000
- **Memory**: Energy = gigabyteHours * coefficient * PUE * replicationFactor
- **Networking**: Energy = gigabytes * coefficient * PUE
- **CO2e**: CO2e = kilowattHours * emissionFactor

All emission factors are in metric tons CO2e per kWh.

## Example Usage

### Using cURL

```bash
# Calculate AWS compute carbon footprint
curl -X POST http://localhost:3000/api/aws/compute \
  -H "Content-Type: application/json" \
  -d '{
    "region": "us-east-1",
    "cpuUtilizationAverage": 50,
    "vCpuHours": 100
  }'
```

### Using JavaScript (fetch)

```javascript
const response = await fetch('http://localhost:3000/api/aws/compute', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    region: 'us-east-1',
    cpuUtilizationAverage: 50,
    vCpuHours: 100,
  }),
})

const data = await response.json()
console.log(`Carbon footprint: ${data.co2e} metric tons CO2e`)
```

## Notes

- All CO2e values are returned in metric tons
- Energy values are in kilowatt hours (kWh)
- If a region is not found, the API will use the "Unknown" region's emission factor
- Default CPU utilization is 50% if not provided
- Replication factors are provider-specific and vary by service type

## License

MIT
