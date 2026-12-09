const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

const getDesignations = async (req, res) => {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        var_desigantion_engname AS designation_name, 
        num_desigantion_id AS designation_id
      FROM 
        admins.aoms_desigantion_mas
    `;

    const result = await connection.execute(query, [], {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json({
      success: true,
      data: result.rows
    });

  } catch (err) {
    console.error('Error fetching designations:', err);
    res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: err.message
    });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr);
      }
    }
  }
};

module.exports = getDesignations;
