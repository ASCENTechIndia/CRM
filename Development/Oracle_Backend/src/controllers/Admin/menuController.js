// const oracledb = require("oracledb");
// const { getConnection } = require("../../../src/config/database");

// const getMenus = async (req, res) => {
//   let connection;
//   try {
//     const { userId, ulbId, deptId } = req.query;

//     console.log("Received Query Params - User:", userId, "ULB:", ulbId, "Dept:", deptId);

//     if (!userId || !ulbId || !deptId) {
//       return res.status(400).json({ success: false, message: "Missing required query parameters" });
//     }

//     connection = await getConnection();

//     const query = `
//       select num_menumaster_menuid menuid,
//        var_menumaster_pagetitle menutitle,
//        num_menumaster_parentmenuid parentid,
//        var_menumaster_pagepath pagepath,
//        num_menumaster_orderby orderby
//   from admins.aoma_menumaster_mas
//  where num_menumaster_parentmenuid = 0
//    and num_menumaster_deptid = :deptId
// union
// select num_menumaster_menuid menuid,
//        var_menumaster_pagetitle menutitle,
//        num_menumaster_parentmenuid parentid,
//        var_menumaster_pagepath pagepath,
//        num_menumaster_orderby orderby
//   from admins.aoma_menumaster_mas
//        inner join admins.aoma_MenuULB_Config
//                on num_menucorporation_menuid = num_menumaster_menuid
//        inner join admins.aoma_MenuUser_Config
//                on num_menuuser_menuid = num_menumaster_menuid
//  where var_menuuser_activeflag = 'Y'
//    and var_menuuser_userid = :userId
//    and var_menumaster_pagepath is not null
//    and num_menumaster_deptid = :deptId
//    and num_menucorporation_ulbid = :ulbId
// order by orderby

//     `;

//     const binds = { userId, ulbId, deptId };
//     const result = await connection.execute(query, binds, {
//       outFormat: oracledb.OUT_FORMAT_OBJECT,
//     });

//     res.json({ success: true, data: result.rows });
//   } catch (error) {
//     console.error("Error fetching menu data:", error);
//     res.status(500).json({ success: false, message: "Error fetching menu data" });
//   } finally {
//     if (connection) {
//       try {
//         await connection.close();
//       } catch (err) {
//         console.error("Error closing Oracle connection:", err);
//       }
//     }
//   }
// };

// module.exports = { getMenus };


const oracledb = require('oracledb');
const { getConnection } = require('../../../src/config/database');

async function fetchMenu(req, res) {
  const { userId, ulbId ,crmDepartment} = req.query;

  if (!userId) {
    return res.status(400).json({ message: "Missing 'userId'." });
  }

  if (!ulbId) {
    return res.status(400).json({ message: "Missing 'ulbId'." });
  }

  //const CRM_Department = 1; // ✅ Set your CRM Department number here

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        num_menumaster_menuid AS menuid,
        var_menumaster_pagetitle AS menutitle,
        num_menumaster_parentmenuid AS parentid,
        var_menumaster_pagepath AS pagepath,
        num_menumaster_orderby AS orderby
      FROM 
        admins.aoma_menumaster_mas
      WHERE 
        num_menumaster_parentmenuid = 0
        AND num_menumaster_deptid = :crmDepartment
        AND var_menumaster_pagetitle <> 'Logout' -- Exclude Logout
      UNION

      SELECT 
        mm.num_menumaster_menuid AS menuid,
        mm.var_menumaster_pagetitle AS menutitle,
        mm.num_menumaster_parentmenuid AS parentid,
        mm.var_menumaster_pagepath AS pagepath,
        mm.num_menumaster_orderby AS orderby
      FROM 
        admins.aoma_menumaster_mas mm
        INNER JOIN admins.aoma_MenuULB_Config muc ON muc.num_menucorporation_menuid = mm.num_menumaster_menuid
        INNER JOIN admins.aoma_MenuUser_Config mucfg ON mucfg.num_menuuser_menuid = mm.num_menumaster_menuid
      WHERE 
        mucfg.var_menuuser_activeflag = 'Y'
        AND mucfg.var_menuuser_userid = :userId
        AND mm.var_menumaster_pagepath IS NOT NULL
        AND mm.num_menumaster_deptid = :crmDepartment
        AND muc.num_menucorporation_ulbid = :ulbId
         AND var_menumaster_pagetitle <> 'Logout' -- Exclude Logout
      ORDER BY 
        orderby
    `;

    const binds = {
      userId,
      ulbId,
      crmDepartment: crmDepartment
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

const excludedTitles = ['मेनु मास्टर','वापरकर्ताची यादी ','Department Master','Menu Access','Mobile Version Apk Update'];
console.log("Menu Titles:", result.rows.map(r => r.MENUTITLE));

const filteredRows = result.rows.filter(
  (row) => !excludedTitles.includes(row.MENUTITLE),
  
);
const cleanedRows = filteredRows.map((row) => ({
  ...row,
  PAGEPATH: row.PAGEPATH
    ? row.PAGEPATH.replace(/\.aspx(?=$|\?)/i, "") // removes only .aspx or .aspx? at the end
    : row.PAGEPATH
}));
// res.json({ success: true, data: filteredRows });
    res.status(200).json(cleanedRows);

  } catch (err) {
    console.error("Error fetching menu:", err);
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

module.exports = fetchMenu;
