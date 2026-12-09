const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintTypes(req, res) {
  const { ulbId, departmentId } = req.query;

  if (!ulbId || isNaN(ulbId) || !departmentId || isNaN(departmentId)) {
    return res.status(400).json({ message: "Missing or invalid 'ulbId' or 'departmentId'. Both must be numbers." });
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
        deptname AS DepartmantName
      FROM 
        crm.aomcm_complainttype_def 
      INNER JOIN 
        prop.vw_deptconfig 
      ON 
        deptid = VAR_COMPLNTTYP_DEPTID 
        AND num_complainttype_ulbid = ulbid
      WHERE 
        ulbid = :ulbId 
        AND VAR_COMPLNTTYP_ACTIVEFLAG = 'Y' 
        AND VAR_COMPLNTTYP_DEPTID = :departmentId
      ORDER BY 
        NUM_COMPLNTTYP_ID
    `;

    const binds = {
      ulbId: Number(ulbId),
      departmentId: Number(departmentId)
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint types:", err);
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

module.exports = getComplaintTypes;
