const express = require('express');
const router = express.Router();
const pool = require('../db');

const DEFAULT_ORGANIZATION_ID = '00000000-0000-0000-0000-000000000001';

// POST /api/devices - Register device with machine address
router.post('/', async (req, res) => {
  try {
    const { machine_address, name, ip_address, user_agent, os, os_version, app_version, screen_resolution } = req.body;

    if (!machine_address) {
      return res.status(400).json({
        error: 'machine_address is required'
      });
    }

    // Check if device already exists
    const existingDevice = await pool.query(
      'SELECT * FROM devices WHERE device_id = $1',
      [machine_address]
    );

    if (existingDevice.rows.length > 0) {
      // Update last_seen and status
      const updated = await pool.query(
        `UPDATE devices 
         SET last_seen = CURRENT_TIMESTAMP, 
             status = 'ONLINE',
             ip_address = COALESCE($2, ip_address),
             user_agent = COALESCE($3, user_agent),
             os = COALESCE($4, os),
             os_version = COALESCE($5, os_version),
             app_version = COALESCE($6, app_version),
             screen_resolution = COALESCE($7, screen_resolution)
         WHERE device_id = $1 
         RETURNING *`,
        [machine_address, ip_address, user_agent, os, os_version, app_version, screen_resolution]
      );

      const device = updated.rows[0];

      return res.status(200).json({
        message: 'Device updated successfully',
        device: {
          id: device.id,
          device_id: device.device_id,
          name: device.name,
          status: device.status,
          ip_address: device.ip_address,
          user_agent: device.user_agent,
          os: device.os,
          os_version: device.os_version,
          app_version: device.app_version,
          screen_resolution: device.screen_resolution,
          last_seen: device.last_seen,
          created_at: device.created_at
        }
      });
    }

    // Create new device
    const result = await pool.query(
      `INSERT INTO devices (
        id,
        device_id, 
        name, 
        organization_id, 
        status,
        ip_address,
        user_agent,
        os,
        os_version,
        app_version,
        screen_resolution,
        updated_at
      ) VALUES (gen_random_uuid(), $1, $2, $3, 'ONLINE', $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP) 
      RETURNING *`,
      [
        machine_address,
        name || `Device-${machine_address.substring(0, 8)}`,
        DEFAULT_ORGANIZATION_ID,
        ip_address || null,
        user_agent || null,
        os || null,
        os_version || null,
        app_version || null,
        screen_resolution || null
      ]
    );

    const device = result.rows[0];

    res.status(201).json({
      message: 'Device registered successfully',
      device: {
        id: device.id,
        device_id: device.device_id,
        name: device.name,
        status: device.status,
        ip_address: device.ip_address,
        user_agent: device.user_agent,
        os: device.os,
        os_version: device.os_version,
        app_version: device.app_version,
        screen_resolution: device.screen_resolution,
        api_key: device.api_key,
        last_seen: device.last_seen,
        created_at: device.created_at
      }
    });
  } catch (err) {
    console.error('Error registering device:', err);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// GET /api/devices - List all devices
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, device_id, name, status, ip_address, os, os_version, app_version, 
              screen_resolution, last_seen, created_at 
       FROM devices 
       ORDER BY created_at DESC`
    );
    res.json({
      devices: result.rows
    });
  } catch (err) {
    console.error('Error fetching devices:', err);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// GET /api/devices/:id - Get device by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT id, device_id, name, status, ip_address, user_agent, os, os_version, 
              app_version, screen_resolution, api_key, last_seen, created_at, updated_at
       FROM devices WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Device not found'
      });
    }

    res.json({
      device: result.rows[0]
    });
  } catch (err) {
    console.error('Error fetching device:', err);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

module.exports = { router };
