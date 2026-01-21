/**
 * Storage Manager
 * Handles JSON file CRUD operations for agents, history, credentials, etc.
 */

const fs = require('fs').promises;
const path = require('path');
const config = require('./config');

class Storage {
  /**
   * Save JSON data to file
   * @param {string} type - Type of data (agents, credentials, history, state)
   * @param {string} filename - Filename (without .json extension)
   * @param {object} data - Data to save
   */
  async save(type, filename, data) {
    try {
      const dir = config.getPath(type);
      const filePath = path.join(dir, `${filename}.json`);

      // Ensure directory exists
      await fs.mkdir(dir, { recursive: true });

      // Write JSON with pretty formatting
      await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');

      return true;
    } catch (error) {
      throw new Error(`Failed to save ${type}/${filename}: ${error.message}`);
    }
  }

  /**
   * Load JSON data from file
   * @param {string} type - Type of data
   * @param {string} filename - Filename (without .json extension)
   * @returns {object|null} - Loaded data or null if not found
   */
  async load(type, filename) {
    try {
      const dir = config.getPath(type);
      const filePath = path.join(dir, `${filename}.json`);

      const content = await fs.readFile(filePath, 'utf8');
      return JSON.parse(content);
    } catch (error) {
      if (error.code === 'ENOENT') {
        return null; // File doesn't exist
      }
      throw new Error(`Failed to load ${type}/${filename}: ${error.message}`);
    }
  }

  /**
   * List all files of a specific type
   * @param {string} type - Type of data
   * @returns {array} - Array of filenames (without .json extension)
   */
  async list(type) {
    try {
      const dir = config.getPath(type);

      // Create directory if it doesn't exist
      await fs.mkdir(dir, { recursive: true });

      const files = await fs.readdir(dir);
      return files
        .filter(f => f.endsWith('.json'))
        .map(f => f.replace('.json', ''));
    } catch (error) {
      throw new Error(`Failed to list ${type}: ${error.message}`);
    }
  }

  /**
   * Delete a file
   * @param {string} type - Type of data
   * @param {string} filename - Filename (without .json extension)
   */
  async delete(type, filename) {
    try {
      const dir = config.getPath(type);
      const filePath = path.join(dir, `${filename}.json`);

      await fs.unlink(filePath);
      return true;
    } catch (error) {
      if (error.code === 'ENOENT') {
        return false; // File doesn't exist
      }
      throw new Error(`Failed to delete ${type}/${filename}: ${error.message}`);
    }
  }

  /**
   * Check if a file exists
   * @param {string} type - Type of data
   * @param {string} filename - Filename (without .json extension)
   * @returns {boolean}
   */
  async exists(type, filename) {
    try {
      const dir = config.getPath(type);
      const filePath = path.join(dir, `${filename}.json`);

      await fs.access(filePath);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Load all files of a specific type
   * @param {string} type - Type of data
   * @returns {array} - Array of loaded data objects
   */
  async loadAll(type) {
    const filenames = await this.list(type);
    const data = [];

    for (const filename of filenames) {
      const item = await this.load(type, filename);
      if (item) {
        data.push({ ...item, _filename: filename });
      }
    }

    return data;
  }

  /**
   * Save text file (for prompts, logs, etc.)
   * @param {string} type - Type of data
   * @param {string} filename - Filename (with extension)
   * @param {string} content - Text content
   */
  async saveText(type, filename, content) {
    try {
      const dir = config.getPath(type);
      const filePath = path.join(dir, filename);

      // Ensure directory exists
      await fs.mkdir(dir, { recursive: true });

      await fs.writeFile(filePath, content, 'utf8');
      return true;
    } catch (error) {
      throw new Error(`Failed to save text ${type}/${filename}: ${error.message}`);
    }
  }

  /**
   * Load text file
   * @param {string} type - Type of data
   * @param {string} filename - Filename (with extension)
   * @returns {string|null}
   */
  async loadText(type, filename) {
    try {
      const dir = config.getPath(type);
      const filePath = path.join(dir, filename);

      return await fs.readFile(filePath, 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') {
        return null;
      }
      throw new Error(`Failed to load text ${type}/${filename}: ${error.message}`);
    }
  }
}

module.exports = new Storage();
