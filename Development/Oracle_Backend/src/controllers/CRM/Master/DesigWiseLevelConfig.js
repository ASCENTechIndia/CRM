
const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');


async function getDesigWiseLevel(req, res) {
  let connection;
  try {
    const { orgId } = req.body; // or req.query

    if (!orgId) {
      return res.status(400).json({
        success: false,
        message: "orgId is required",
      });
    }

    connection = await getConnection();

    const query = `
      SELECT 
        num_desiglevlcfg_id,
        deptname AS var_dept_name,
        num_desiglevlcfg_ulbid,
        var_level_level,
        num_desiglevlcfg_levelid,
        desig_ename AS var_desg_name,
        num_desiglevlcfg_desigid
      FROM aomcm_desigwiselevelconfig_det
      INNER JOIN admins.vw_deptdesigconfig desig
        ON num_desiglevlcfg_desigid = desig.desig_id
        AND desig.ulbid = num_desiglevlcfg_ulbid
      INNER JOIN aomcm_level_mas 
        ON num_desiglevlcfg_levelid = num_level_id
      INNER JOIN prop.vw_deptconfig dept
        ON desig.dept_id = dept.deptid
        AND dept.ulbid = num_desiglevlcfg_ulbid
      WHERE num_desiglevlcfg_ulbid = :orgId
      ORDER BY deptname
    `;

    const result = await connection.execute(
      query,
      { orgId: Number(orgId) },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({
      success: true,
      data: result.rows,
    });

  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message,
    });
  } finally {
    if (connection) await connection.close();
  }
}

async function getDesignationByDept(req, res) {
  let connection;
  try {
    const { orgId, deptId } = req.body;

    if (!orgId || !deptId) {
      return res.status(400).json({
        success: false,
        message: "orgId and deptId are required",
      });
    }

    connection = await getConnection();

    const query = `
      SELECT desig_ename, desig_id
      FROM admins.vw_deptdesigconfig
      WHERE ulbid = :orgId
        AND dept_id = :deptId
      ORDER BY desig_ename
    `;

    const result = await connection.execute(
      query,
      {
        orgId: Number(orgId),
        deptId: Number(deptId),
      },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({
      success: true,
      data: result.rows,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  } finally {
    if (connection) await connection.close();
  }
}

async function getDesigWiseLevelById(req, res) {
  let connection;
  try {
    const { orgId, configId } = req.body;

    if (!orgId || !configId) {
      return res.status(400).json({
        success: false,
        message: "orgId and configId are required",
      });
    }

    connection = await getConnection();

    const query = `
      SELECT 
        num_desiglevlcfg_id,
        dept.deptid AS deptid,
        deptname AS var_dept_name,
        num_desiglevlcfg_ulbid,
        var_level_level,
        num_desiglevlcfg_levelid,
        desig_ename AS var_desg_name,
        num_desiglevlcfg_desigid
      FROM aomcm_desigwiselevelconfig_det
      INNER JOIN admins.vw_deptdesigconfig desig
        ON num_desiglevlcfg_desigid = desig.desig_id
        AND desig.ulbid = num_desiglevlcfg_ulbid
      INNER JOIN aomcm_level_mas 
        ON num_desiglevlcfg_levelid = num_level_id
      INNER JOIN prop.vw_deptconfig dept
        ON desig.dept_id = dept.deptid
        AND dept.ulbid = num_desiglevlcfg_ulbid
      WHERE num_desiglevlcfg_id = :configId
        AND num_desiglevlcfg_ulbid = :orgId
    `;

    const result = await connection.execute(
      query,
      {
        configId: Number(configId),
        orgId: Number(orgId),
      },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({
      success: true,
      data: result.rows[0] || null,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  } finally {
    if (connection) await connection.close();
  }
}

async function getComplaintTypeConfig(req, res) {
  let connection;
  try {
    const { orgId } = req.body;

    if (!orgId) {
      return res.status(400).json({
        success: false,
        message: "orgId is required",
      });
    }

    connection = await getConnection();

    const query = `
      SELECT
        num_complntcfg_id,
        var_complnttyp_type,
        var_level_level,
        var_complntcfg_days,
        deptname
      FROM aomcm_complaintypeconfig_det
      INNER JOIN aomcm_complainttype_def
        ON num_complnttyp_id = num_complntcfg_complnttypeid
      INNER JOIN prop.vw_deptconfig
        ON deptid = var_complnttyp_deptid
        AND ulbid = num_complainttype_ulbid
      INNER JOIN aomcm_level_mas
        ON num_level_id = num_complntcfg_levelid
      WHERE num_complainttype_ulbid = :orgId
      ORDER BY deptname, var_complnttyp_type, var_level_level
    `;

    const result = await connection.execute(
      query,
      { orgId: Number(orgId) },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({
      success: true,
      data: result.rows,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  } finally {
    if (connection) await connection.close();
  }
}

async function getComplaintTypeConfigById(req, res) {
  let connection;
  try {
    const { configId, orgId } = req.body;

    if (!configId || !orgId) {
      return res.status(400).json({
        success: false,
        message: "configId and orgId are required",
      });
    }

    connection = await getConnection();

    const query = `
      SELECT
        num_complntcfg_id,
        deptid,
        var_complnttyp_type,
        num_complnttyp_id,
        var_level_level,
        var_complntcfg_days,
        num_complntcfg_levelid,
        deptname
      FROM aomcm_complaintypeconfig_det
      INNER JOIN aomcm_complainttype_def
        ON num_complnttyp_id = num_complntcfg_complnttypeid
      INNER JOIN prop.vw_deptconfig
        ON deptid = var_complnttyp_deptid
        AND ulbid = num_complainttype_ulbid
      INNER JOIN aomcm_level_mas
        ON num_level_id = num_complntcfg_levelid
      WHERE num_complntcfg_id = :configId
        AND num_complainttype_ulbid = :orgId
    `;

    const result = await connection.execute(
      query,
      {
        configId: Number(configId),
        orgId: Number(orgId),
      },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({
      success: true,
      data: result.rows[0] || null,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  } finally {
    if (connection) await connection.close();
  }
}

async function insertDesigWiseLevelConfig(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const {
      in_userid,
      in_ulbid,
      in_levelid,
      in_desigid,
    } = req.body;

    // Validate required parameters
    if (!in_userid || !in_ulbid || !in_levelid || !in_desigid) {
      return res.status(400).json({
        out_errcode: -120,
        out_errmsg: "Missing required parameters: in_userid, in_ulbid, in_levelid, in_desigid",
      });
    }

    const bindVars = {
      in_userid,
      in_ulbid: Number(in_ulbid),
      in_levelid: Number(in_levelid),
      in_desigid: Number(in_desigid),
      out_errcode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      out_errmsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 500 },
    };

    const result = await connection.execute(
      `BEGIN 
         aomcm_desigwiselevelconfig_ins(
          :in_userid,
          :in_ulbid,
          :in_levelid,
          :in_desigid,
          :out_errcode,
          :out_errmsg
         );
       END;`,
      bindVars,
      { autoCommit: true }
    );

    res.json({
      out_errcode: result.outBinds.out_errcode,
      out_errmsg: result.outBinds.out_errmsg,
    });

  } catch (error) {
    console.error("❌ Error executing stored procedure:", error);
    res.status(500).json({
      out_errcode: -110,
      out_errmsg: "Error processing designation wise level configuration",
      ERROR: error.message,
    });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("❌ Error closing Oracle connection:", closeErr);
      }
    }
  }
}

async function insertComplaintLevelConfig(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const {
      in_userid,
      in_ulbid,
      in_levelid,
      in_complnttypeid,
      in_days,
      in_mode,
      in_id,
    } = req.body;

    // Validate required parameters
    if (!in_userid || !in_ulbid || !in_levelid || !in_complnttypeid || !in_days || in_mode === undefined) {
      return res.status(400).json({
        out_errcode: -120,
        out_errmsg: "Missing required parameters: in_userid, in_ulbid, in_levelid, in_complnttypeid, in_days, in_mode",
      });
    }

    const bindVars = {
      in_userid,
      in_ulbid: Number(in_ulbid),
      in_levelid: Number(in_levelid),
      in_complnttypeid: Number(in_complnttypeid),
      in_days,
      in_mode: Number(in_mode),
      in_id: in_id ? Number(in_id) : null,
      out_errcode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      out_errmsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 500 },
    };

    const result = await connection.execute(
      `BEGIN 
         aomcm_complevelconfig_ins(
          :in_userid,
          :in_ulbid,
          :in_levelid,
          :in_complnttypeid,
          :in_days,
          :in_mode,
          :in_id,
          :out_errcode,
          :out_errmsg
         );
       END;`,
      bindVars,
      { autoCommit: true }
    );

    res.json({
      out_errcode: result.outBinds.out_errcode,
      out_errmsg: result.outBinds.out_errmsg,
    });

  } catch (error) {
    console.error("❌ Error executing stored procedure:", error);
    res.status(500).json({
      out_errcode: -110,
      out_errmsg: "Error processing complaint level configuration",
      ERROR: error.message,
    });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("❌ Error closing Oracle connection:", closeErr);
      }
    }
  }
}

module.exports = { getDesigWiseLevel, getDesignationByDept, getDesigWiseLevelById, getComplaintTypeConfig, getComplaintTypeConfigById, insertDesigWiseLevelConfig, insertComplaintLevelConfig };