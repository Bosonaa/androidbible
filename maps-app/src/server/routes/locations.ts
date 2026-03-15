import { Router, Request, Response } from 'express';
import { getDb, Location, CreateLocationInput } from '../database';

const router = Router();

// GET all locations
router.get('/', (_req: Request, res: Response) => {
  try {
    const db = getDb();
    const locations = db.prepare(`
      SELECT * FROM locations ORDER BY created_at DESC
    `).all() as Location[];

    const locationsWithAttrs = locations.map(loc => {
      const attributes = db.prepare(`
        SELECT * FROM location_attributes WHERE location_id = ?
      `).all(loc.id);
      return { ...loc, attributes };
    });

    res.json(locationsWithAttrs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch locations' });
  }
});

// GET single location
router.get('/:id', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const location = db.prepare('SELECT * FROM locations WHERE id = ?').get(req.params.id) as Location | undefined;

    if (!location) {
      return res.status(404).json({ error: 'Location not found' });
    }

    const attributes = db.prepare('SELECT * FROM location_attributes WHERE location_id = ?').all(location.id);
    res.json({ ...location, attributes });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch location' });
  }
});

// POST create location
router.post('/', (req: Request, res: Response) => {
  try {
    const input: CreateLocationInput = req.body;

    if (!input.title || input.latitude == null || input.longitude == null) {
      return res.status(400).json({ error: 'title, latitude, and longitude are required' });
    }

    const db = getDb();

    const insertLocation = db.prepare(`
      INSERT INTO locations (title, description, category, latitude, longitude, address)
      VALUES (@title, @description, @category, @latitude, @longitude, @address)
    `);

    const insertAttr = db.prepare(`
      INSERT INTO location_attributes (location_id, key, value)
      VALUES (@location_id, @key, @value)
    `);

    const createWithAttrs = db.transaction((data: CreateLocationInput) => {
      const result = insertLocation.run({
        title: data.title,
        description: data.description ?? null,
        category: data.category ?? 'general',
        latitude: data.latitude,
        longitude: data.longitude,
        address: data.address ?? null,
      });

      const locationId = result.lastInsertRowid;

      if (data.attributes && data.attributes.length > 0) {
        for (const attr of data.attributes) {
          insertAttr.run({ location_id: locationId, key: attr.key, value: attr.value });
        }
      }

      return locationId;
    });

    const newId = createWithAttrs(input);
    const created = db.prepare('SELECT * FROM locations WHERE id = ?').get(newId) as Location;
    const attributes = db.prepare('SELECT * FROM location_attributes WHERE location_id = ?').all(newId);

    res.status(201).json({ ...created, attributes });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create location' });
  }
});

// PUT update location
router.put('/:id', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM locations WHERE id = ?').get(req.params.id);

    if (!existing) {
      return res.status(404).json({ error: 'Location not found' });
    }

    const input: Partial<CreateLocationInput> = req.body;

    const updateLocation = db.prepare(`
      UPDATE locations
      SET title = COALESCE(@title, title),
          description = COALESCE(@description, description),
          category = COALESCE(@category, category),
          latitude = COALESCE(@latitude, latitude),
          longitude = COALESCE(@longitude, longitude),
          address = COALESCE(@address, address)
      WHERE id = @id
    `);

    const deleteAttrs = db.prepare('DELETE FROM location_attributes WHERE location_id = ?');
    const insertAttr = db.prepare(`
      INSERT INTO location_attributes (location_id, key, value)
      VALUES (@location_id, @key, @value)
    `);

    const updateWithAttrs = db.transaction(() => {
      updateLocation.run({ ...input, id: req.params.id });

      if (input.attributes !== undefined) {
        deleteAttrs.run(req.params.id);
        for (const attr of input.attributes) {
          insertAttr.run({ location_id: req.params.id, key: attr.key, value: attr.value });
        }
      }
    });

    updateWithAttrs();

    const updated = db.prepare('SELECT * FROM locations WHERE id = ?').get(req.params.id) as Location;
    const attributes = db.prepare('SELECT * FROM location_attributes WHERE location_id = ?').all(req.params.id);

    res.json({ ...updated, attributes });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update location' });
  }
});

// DELETE location
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const result = db.prepare('DELETE FROM locations WHERE id = ?').run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Location not found' });
    }

    res.json({ message: 'Location deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete location' });
  }
});

export default router;
