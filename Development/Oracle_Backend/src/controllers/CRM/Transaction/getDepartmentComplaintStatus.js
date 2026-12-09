const oracledb = require("oracledb");
const { getConnection } = require("../../../config/database");

const getComplaintStatusSummary = async (req, res) => {
  let connection;

  try {
    const { OrgId, UserDesgid, UserDepid } = req.query;

    if (!OrgId || !UserDesgid || !UserDepid) {
      return res.status(400).json({
        success: false,
        message: "OrgId, UserDesgid, and UserDepid are required in session.",
      });
    }

    // Define all roles from the enum
    const UserLevels = {
      Administrator: 1,
      SanitaryInspector: 2,
      Seniorclerk: 3,
      JuniorEngineer: 4,
      AssistantMunicipalCommissioner: 5,
      AssistantProjectOfficer: 6,
      Clerk: 7,
      AssistantLibrarian: 8,
      AssistantMunicipalCorporation: 9,
      MedicalHealthOfficer: 10,
      DeputyEngineer: 11,
      ExecutiveEngineer: 12,
      ChiefFireOfficer: 13,
      DeputyCommissioner: 14,
      Engineer: 15,
      ChiefAccountOfficer: 16,
      AssistantSuperitendent: 17,
      Librarian: 18,
      CityEngineer: 19,
      DeputyDirector: 20,
      ChiefAuditor: 21,
      MunicipalSecretary: 22,
      Superitendent: 23
    };

    // Roles allowed to view all departments
    const privilegedRoles = [
      UserLevels.DeputyCommissioner,
      UserLevels.ExecutiveEngineer,
      UserLevels.CityEngineer,
      UserLevels.DeputyDirector,
      UserLevels.ChiefAuditor,
      UserLevels.MunicipalSecretary,
      UserLevels.Superitendent,
      UserLevels.Administrator
    ];

    const CRM_Department = 10; // Replace with your actual CRM department enum value

    // Build query
    let query = `
      SELECT deptid, deptname,
             NVL(SUM(Pending), 0) AS Pending,
             NVL(SUM(Close1), 0) AS Close1,
             NVL(SUM(Total), 0) AS Total,
             NVL(SUM(Es), 0) AS Es
      FROM (
        SELECT a.deptid,
               deptname,
               checkedstatus,
               currentstatus,
               var_cmltdet_srvclstatu AS servicestatus,
               checkdate,
               CASE WHEN checkedstatus = 'Y' THEN 1 END AS Total,
               CASE WHEN currentstatus <> 'CL' AND checkedstatus = 'Y' THEN 1 END AS Pending,
               CASE WHEN currentstatus = 'CL' THEN 1 END AS Close1,
               CASE WHEN (currentstatus <> 'CL' AND checkedstatus = 'Y')
                         AND (TO_DATE(SYSDATE, 'dd-MM-yyyy') - TO_DATE(checkdate, 'dd-MM-yyyy')) >
                             (NVL(b.num_stage1_days, 0) + NVL(b.num_stage2_days, 0))
                    THEN 1 END AS Es
        FROM view_complaint a
        INNER JOIN prop.vw_deptconfig d ON a.deptid = d.deptid AND a.ulbid = d.ulbid
        LEFT OUTER JOIN aomcm_escalation b ON a.deptid = b.num_dept_id
        LEFT OUTER JOIN aomcm_complaintdetn_def ON cmplno = var_cmltdet_cmplno 
            AND cmpldetmaxid = num_cmltdet_id
        WHERE checkdate IS NOT NULL
          AND a.ulbid = :orgId
    `;

    const isPrivileged =
      privilegedRoles.includes(parseInt(UserDesgid)) || UserDepid === "27";

    if (!isPrivileged) {
      query += ` AND a.deptid = ${CRM_Department} `;
    }

    query += `
      )
      GROUP BY deptname, deptid
      ORDER BY deptname
    `;

    connection = await getConnection();

    const binds = { orgId: OrgId };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.status(200).json({
      success: true,
      data: result.rows,
    });

  } catch (error) {
    console.error("Error in getComplaintStatusSummary:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing DB connection:", err);
      }
    }
  }
};


module.exports = getComplaintStatusSummary;
