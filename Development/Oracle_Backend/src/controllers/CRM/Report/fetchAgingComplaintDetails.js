const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');


async function readClob(clob) {
  return new Promise((resolve, reject) => {
    let data = "";

    clob.setEncoding("utf8");

    clob.on("data", chunk => {
      data += chunk;
    });

    clob.on("end", () => {
      resolve(data);
    });

    clob.on("error", err => {
      reject(err);
    });
  });
}
async function fetchAgingComplaintDetails(req, res) {
  let connection;

  try {
    const { deptId, orgId, fromDate, toDate, complaintSource,flag } = req.query;

    if (!deptId || !orgId || !fromDate || !toDate) {
      return res.status(400).json({ message: "Missing required parameters" });
    }

    connection = await getConnection();

    let query = `
      SELECT *
      FROM Vw_AgingCompdetls
      WHERE deptid = :deptId
        AND ULBID = :orgId
        AND TRUNC(cmplregdate) BETWEEN TO_DATE(:fromDate, 'DD-Mon-YYYY') 
        AND TO_DATE(:toDate, 'DD-Mon-YYYY')
    `;

    const bindParams = {
       deptId: Number(deptId),
      orgId: Number(orgId),
      fromDate,
      toDate
    };

    if (complaintSource && complaintSource !== "-1" && complaintSource !== "0") {
      query += " AND sourceid = :complaintSource";
      bindParams.complaintSource = complaintSource;
    }

     if (flag) {
      switch (flag) {
        case "Aging0_7":
          query += `
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) < 8
            AND currentstatus <> 'Closed'
          `;
          break;

        case "Aging8_14":
          query += `
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) >= 8
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) < 15
            AND currentstatus <> 'Closed'
          `;
          break;

        case "Aging15_21":
          query += `
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) >= 15
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) < 22
            AND currentstatus <> 'Closed'
          `;
          break;

        case "Aging21":
          query += `
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) >= 22
            AND currentstatus <> 'Closed'
          `;
          break;

        case "TotalPending":
          query += ` AND currentstatus <> 'Closed'`;
          break;

        case "Closed":
          query += ` AND currentstatus = 'Closed'`;
          break;

        default:
          break;
      }
    }

     query += ` ORDER BY cmplregdate DESC`;


    const result = await connection.execute(query, bindParams, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    if (result.rows.length > 0) {
const processedRows = [];

for (const row of result.rows) {
  const newRow = {};

  for (const key in row) {
    const value = row[key];

    // ✅ Handle CLOB
    if (value && typeof value === "object" && value.constructor.name === "Lob") {
      newRow[key] = await readClob(value);
    } else {
      newRow[key] = value;
    }
  }

  processedRows.push(newRow);
}res.status(200).json({
  status: "success",
  data: processedRows
});
    } else {
      res.status(200).json({
        status: "empty",
        message: "No records found.",
        data: []
      });
    }

  } catch (err) {
    console.error("Error fetching aging complaint details:", err);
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

module.exports = fetchAgingComplaintDetails;
