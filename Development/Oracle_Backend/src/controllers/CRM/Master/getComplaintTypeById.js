const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintTypeById(req, res) {
  const { complaintTypeId, ulbId } = req.query;

  if (!complaintTypeId || isNaN(complaintTypeId) || !ulbId || isNaN(ulbId)) {
    return res.status(400).json({ message: "Missing or invalid 'complaintTypeId' or 'ulbId'" });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        NUM_COMPLNTTYP_ID AS complaintId,
        VAR_COMPLNTTYP_TYPE AS complaint_Type,
        VAR_COMPLNTTYP_ACTIVEFLAG AS isActive,
        VAR_COMPLNTTYP_DEPTID AS departmentId,
        VAR_COMPLNTTYP_CODE,
        VAR_COMPLNTTYP_TYPEMar AS complaintTypeMar
      FROM 
        crm.aomcm_complainttype_def
      WHERE 
        NUM_COMPLNTTYP_ID = :complaintTypeId 
        AND num_complainttype_ulbid = :ulbId
    `;

    const binds = {
      complaintTypeId: Number(complaintTypeId),
      ulbId: Number(ulbId)
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint type:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing DB connection:", err);
      }
    }
  }
}

module.exports = getComplaintTypeById;
