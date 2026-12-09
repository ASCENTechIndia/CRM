const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchDepartmentsByUlbId(req, res) {
  const { ulbId } = req.query;

  if (!ulbId || isNaN(ulbId)) {
    return res.status(400).json({ message: "Invalid or missing 'ulbId'. It must be a number." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT DISTINCT 
        deptname AS deptname, 
        deptid AS deptid
      FROM 
        CRM.aomcm_complainttype_def
      INNER JOIN 
        prop.vw_deptconfig 
      ON 
        deptid = var_complnttyp_deptid
      WHERE 
        num_complnttyp_id IN (
          SELECT num_complsubtype_compltypid 
          FROM CRM.aomcm_complaintsubtype_def
        )
        AND ulbid = :ulbId
    `;

    const binds = {
      ulbId: Number(ulbId)
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching departments by ulbId:", err);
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

const getDepartments = async (req, res) => {
  let connection;

  try {
    const { orgId, dptConfig } = req.body;

    if (!orgId) {
      return res.status(400).json({
        success: false,
        message: "orgId is required",
      });
    }

    connection = await getConnection();

    let query = `
      SELECT deptname, deptid
      FROM prop.vw_deptconfig
      WHERE ulbid = :orgId
    `;

    const binds = { orgId };

    // ✅ Handle dptConfig (comma separated like "1,2,3")
    if (dptConfig && dptConfig.trim() !== "") {
      const deptIds = dptConfig.split(",");

      query += ` AND deptid IN (${deptIds
        .map((_, i) => `:dpt${i}`)
        .join(",")})`;

      deptIds.forEach((id, i) => {
        binds[`dpt${i}`] = id.trim();
      });
    }

    query += " ORDER BY deptname";

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    return res.status(200).json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error("Error fetching departments:", error);
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Connection close error:", err);
      }
    }
  }
};

const getRoles = async (req, res) => {
  let connection;

  try {
    const { orgId, dptConfig, deptId } = req.body;

    if (!orgId) {
      return res.status(400).json({
        success: false,
        message: "orgId is required",
      });
    }

    connection = await getConnection();

    let query = `
      SELECT DISTINCT desig_ename, desig_id
      FROM prop.vw_desigconfig d
      INNER JOIN admins.aoma_user_def u
        ON d.ulbid = u.num_user_ulbid
        AND d.desig_id = u.num_user_desgid
      WHERE d.ulbid = :orgId
    `;

    const binds = { orgId };

    // ✅ If dptConfig exists (comma-separated like "1,2,3")
    if (dptConfig && dptConfig.trim() !== "") {
      const deptIds = dptConfig.split(",");

      query += ` AND u.num_user_deptid IN (${deptIds
        .map((_, i) => `:dpt${i}`)
        .join(",")})`;

      deptIds.forEach((id, i) => {
        binds[`dpt${i}`] = id.trim();
      });
    } 
    // ✅ Else use selected department
    else if (deptId) {
      query += ` AND u.num_user_deptid = :deptId`;
      binds.deptId = deptId;
    }

    query += ` ORDER BY desig_ename`;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    return res.status(200).json({
      success: true,
      data: result.rows,
    });

  } catch (error) {
    console.error("Error fetching roles:", error);
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Connection close error:", err);
      }
    }
  }
};
const getAssignUsers = async (req, res) => {
  let connection;

  try {
    const { orgId, dptConfig, deptId, desigId } = req.body;

    if (!orgId || !desigId) {
      return res.status(400).json({
        success: false,
        message: "orgId and desigId are required",
      });
    }

    connection = await getConnection();

    let query = `
      SELECT 
        var_user_username,
        num_user_userid
      FROM admins.aoma_user_def
      WHERE num_user_ulbid = :orgId
    `;

    const binds = { orgId };

    // ✅ If dptConfig exists (comma-separated)
    if (dptConfig && dptConfig.trim() !== "") {
      const deptIds = dptConfig.split(",");

      query += ` AND num_user_deptid IN (${deptIds
        .map((_, i) => `:dpt${i}`)
        .join(",")})`;

      deptIds.forEach((id, i) => {
        binds[`dpt${i}`] = id.trim();
      });
    } 
    // ✅ Else use selected department
    else if (deptId) {
      query += ` AND num_user_deptid = :deptId`;
      binds.deptId = deptId;
    }

    // ✅ Filter by designation (role)
    query += ` AND num_user_desgid = :desigId`;
    binds.desigId = desigId;

    query += ` ORDER BY var_user_username`;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    return res.status(200).json({
      success: true,
      data: result.rows,
    });

  } catch (error) {
    console.error("Error fetching assign users:", error);
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Connection close error:", err);
      }
    }
  }
};

module.exports = { fetchDepartmentsByUlbId, getDepartments, getRoles, getAssignUsers };
