import { getMysqlPool } from '../mysql.js';
import { getMongoDb } from '../mongodb.js';

/**
 * GET /api/properties/:id/dashboard
 * Aggregates user role, property hierarchy (MySQL), and device state (MongoDB).
 */
export const getPropertyDashboard = async (req, res) => {
    // Assuming authentication middleware attaches the user to req.user
    const userId = req.user.id; 
    const propertyId = req.params.id;

    try {
        const mysqlPool = getMysqlPool();

        // 1. Authorization Check (MySQL)
        const [accessRecords] = await mysqlPool.query(
            `SELECT property_role, property_name 
             FROM vw_userpropertyaccess 
             WHERE user_id = ? AND property_id = ?`,
            [userId, propertyId]
        );

        if (!accessRecords || accessRecords.length === 0) {
            return res.status(403).json({ 
                error: 'Forbidden', 
                message: 'You do not have access to this property dashboard.' 
            });
        }

        const propertyRole = accessRecords[0].property_role;
        const propertyName = accessRecords[0].property_name;

        // 2. Fetch Hierarchy: Rooms and Devices (MySQL)
        const [devicesData] = await mysqlPool.query(
            `SELECT room_id, room_name, device_id, device_type 
             FROM vw_devicehierarchy 
             WHERE property_id = ?`,
            [propertyId]
        );

        // If no devices exist, return empty structural representation early
        if (!devicesData || devicesData.length === 0) {
            return res.status(200).json({ propertyId, propertyName, role: propertyRole, rooms: [] });
        }

        // Extract an array of UUIDs to query MongoDB
        const deviceIds = devicesData.map(d => d.device_id);

        // 3. Hydrate with Configurations & Telemetry (MongoDB)
        let configsMap = {};
        let telemetryMap = {};
        let isDegraded = false;

        try {
            const db = getMongoDb();
            
            // Execute Mongo queries concurrently
            const [configsRes, telemetryRes] = await Promise.all([
                // Fetch current configurations
                db.collection('device_configurations').find({ 
                    device_id: { $in: deviceIds } 
                }).toArray(),
                
                // Aggregation pipeline to fetch ONLY the most recent telemetry reading per device
                db.collection('sensor_telemetry').aggregate([
                    { $match: { device_id: { $in: deviceIds } } },
                    { $sort: { timestamp: -1 } }, // Sort descending by time
                    { $group: { 
                        _id: "$device_id", 
                        latest_readings: { $first: "$readings" }, 
                        timestamp: { $first: "$timestamp" } 
                    }}
                ]).toArray()
            ]);

            // Transform arrays into Hash Maps for O(1) lookup performance
            configsMap = configsRes.reduce((acc, curr) => {
                acc[curr.device_id] = curr;
                return acc;
            }, {});

            telemetryMap = telemetryRes.reduce((acc, curr) => {
                acc[curr._id] = curr; // _id is the device_id from the $group stage
                return acc;
            }, {});

        } catch (mongoError) {
            console.error('[Dashboard API] MongoDB Fetch Error:', mongoError);
            // We flag the response as degraded so the frontend UI can show a warning banner 
            // (e.g., "Live device statuses are currently unavailable.")
            isDegraded = true; 
        }

        // 4. Merge Data & Group by Room for the Frontend
        const roomsMap = {};

        for (const row of devicesData) {
            // Initialize room if it doesn't exist yet
            if (!roomsMap[row.room_id]) {
                roomsMap[row.room_id] = {
                    roomId: row.room_id,
                    roomName: row.room_name,
                    devices: []
                };
            }
            
            // Push device with hydrated MongoDB data
            roomsMap[row.room_id].devices.push({
                deviceId: row.device_id,
                deviceType: row.device_type,
                config: configsMap[row.device_id]?.config || null,
                lastUpdated: configsMap[row.device_id]?.last_updated || null,
                telemetry: telemetryMap[row.device_id]?.latest_readings || null,
                telemetryTimestamp: telemetryMap[row.device_id]?.timestamp || null
            });
        }

        // 5. Respond
        return res.status(200).json({
            propertyId,
            propertyName,
            role: propertyRole,
            isDegraded,
            rooms: Object.values(roomsMap)
        });

    } catch (error) {
        console.error('[Dashboard API] Critical Aggregation Error:', error);
        return res.status(500).json({ 
            error: 'Internal Server Error',
            message: 'Failed to assemble dashboard data.' 
        });
    }
};