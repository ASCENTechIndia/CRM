const oracledb = require('oracledb');
const { getConnection } = require('../../config/database');

async function fetchComplaintSummary(req, res) {
  const { ulbId, userDesgId, userDepId } = req.query;

  if (!ulbId || !userDesgId || !userDepId) {
    return res.status(400).json({ message: "Missing 'ulbId', 'userDesgId', or 'userDepId'" });
  }

  const highLevelDesgIds = [
    1, // DeputyCommissioner
    2, // ExecutiveEngineer
    3, // CityEngineer
    4, // DeputyDirector
    5, // ChiefAuditor
    6, // MunicipalSecretary
    7, // Superitendent
    8  // Administrator
  ];

  const isHighLevel = highLevelDesgIds.includes(Number(userDesgId)) || userDepId === "27";

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT deptid, deptname, 
             NVL(SUM(Pending), 0) AS Pending, 
             NVL(SUM(Close1), 0) AS Close1,
             NVL(SUM(Total), 0) AS Total, 
             NVL(SUM(Es), 0) AS Es
      FROM (
        SELECT 
          a.deptid,
          deptname,
          checkedstatus,
          currentstatus,
          var_cmltdet_srvclstatu AS servicestatus,
          CHECKDATE,
          CASE WHEN checkedstatus = 'Y' THEN 1 END AS Total,
          CASE WHEN currentstatus <> 'CL' AND checkedstatus = 'Y' THEN 1 END AS Pending,
          CASE WHEN currentstatus = 'CL' THEN 1 END AS Close1,
          CASE 
            WHEN (currentstatus <> 'CL' AND checkedstatus = 'Y') AND 
                 (TRUNC(SYSDATE) - TRUNC(CHECKDATE)) > (b.num_stage1_days + b.num_stage2_days) 
            THEN 1 
          END AS Es
        FROM crm.view_complaint a
        INNER JOIN prop.vw_deptconfig d ON a.deptid = d.deptid AND a.ulbid = d.ulbid
        LEFT OUTER JOIN crm.aomcm_escalation b ON a.deptid = b.num_dept_id
        LEFT OUTER JOIN crm.aomcm_complaintdetn_def ON cmplno = var_cmltdet_cmplno 
                                               AND cmpldetmaxid = num_cmltdet_id
        WHERE CHECKDATE IS NOT NULL
          AND a.ulbid = :ulbId
          ${!isHighLevel ? 'AND a.deptid = 1' : ''} -- Replace 1 with actual CRM_Department value if dynamic
      )
      GROUP BY deptname, deptid
      ORDER BY deptname
    `;

    const result = await connection.execute(query, { ulbId }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("Error executing complaint summary query:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing DB connection:", closeErr);
      }
    }
  }
}

module.exports = fetchComplaintSummary;
