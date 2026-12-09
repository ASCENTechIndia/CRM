
import React from "react";
import "./Table.css";
import { useNavigate } from "react-router-dom";
import FileUpload from "../FileUpload/FileUpload"; // Import FileUpload component

const Table = ({
  id,
  headers = [],
  data = [],
  keyMapping = {},
  onCheckboxChange,
  onRadioChange,
  onDownload,
  onInputChange,
  onFileUpload,
  onSelectAllChange,
  showCheckboxInHeader = true, // ✅ New prop to control checkbox visibility
  customCellRenderer = {}, // ✅ Add this line
  columnStyles
}) => {
  const navigate = useNavigate();
  const isAllChecked = data.length > 0 && data.every((row) => !!row.checked);

  return (
    <div className="table-container">
      <table className="table table-bordered" id={id}>
        {/* ✅ Table Header */}
        <thead className="custom-thead">
          <tr>
            {headers.map((header, index) => {
              const key = keyMapping[header];

              // ✅ Conditionally Show Checkbox in Header
              if (key === "checked" && showCheckboxInHeader) {
                return (
                  <th key={index} className="table-header">
                    <input
                      type="checkbox"
                      checked={isAllChecked}
                      onChange={(e) =>
                        onSelectAllChange && onSelectAllChange(e.target.checked)
                      }
                    />
                  </th>
                );
              }

              return (
                <th key={index} className="table-header">
                  {header}
                </th>
              );
            })}
          </tr>
        </thead>

        {/* ✅ Table Body */}
        <tbody>
          {data.length > 0 ? (
            data.map((row, rowIndex) => (
              <tr key={rowIndex} className="table-row">
                {headers.map((header, colIndex) => {
                  const key = keyMapping[header];

                  // ✅ Checkbox Handling (Only in Body)
                  if (
                    key === "checked" ||
                    key === "approved" ||
                    key === "rejected"
                  ) {
                    return (
                      <td key={colIndex} className="table-cell">
                        <input
                          type="checkbox"
                          checked={!!row[key]}
                          onChange={(e) =>
                            onCheckboxChange &&
                            onCheckboxChange(rowIndex, key, e.target.checked)
                          }
                        />
                      </td>
                    );
                  }

                  // ✅ Navigation Button
                  if (key === "updateStatus") {
                    return (
                      <td key={colIndex} className="table-cell">
                        <button
                          className="download-button"
                          onClick={() =>
                            navigate(
                              "/Pages/Marriage/FrmVaivahikStithiyadi/FrmVaivahikStithiyadi",
                              { state: { data: row } }
                            )
                          }
                        >
                          Select
                        </button>
                      </td>
                    );
                  }
                  if (key === "delete") {
                    return (
                      <td key={colIndex} className="table-cell">
                        <button
                          className="delete-button"
                          onClick={() =>
                            onCheckboxChange && onCheckboxChange(rowIndex, key)
                          }
                          style={{ backgroundColor: "#dc3545", color: "white", border: "none", padding: "4px 8px", borderRadius: "4px", cursor: "pointer" }}
                        >
                          Delete
                        </button>
                      </td>
                    );
                  }
                  // ✅ Radio Button Selection
                  if (key === "select") {
                    return (
                      <td key={colIndex} className="table-cell">
                        <input
                          type="radio"
                          name="selectedRow"
                          onChange={() =>
                            onRadioChange && onRadioChange(rowIndex)
                          }
                        />
                      </td>
                    );
                  }

                  // ✅ Update Link Column
                  if (key === "updateLink") {
                    return (
                      <td key={colIndex} className="table-cell">
                        <a
                          className="update-button"
                          onClick={() => navigate(row.updateLink)}
                        >
                          {row.updateLabel || "Edit"}
                        </a>
                      </td>
                    );
                  }

                  // ✅ Download Buttons
                  if (
                    [
                      "viewDownload",
                      "certificateDownload",
                      "viewDocument",
                    ].includes(key)
                  ) {
                    return (
                      <td key={colIndex} className="table-cell">
                        <button
                          className="download-button"
                          onClick={() => onDownload && onDownload(row, key)}
                        >
                          {["viewDownload", "viewDocument"].includes(key)
                            ? "Download"
                            : "डाऊनलोड करा"}
                        </button>
                      </td>
                    );
                  }

                  // ✅ Input Fields
                  if (key === "volume" || key === "serial") {
                    return (
                      <td key={colIndex} className="table-cell">
                        <input
                          type="text"
                          value={row[key] || ""}
                          onChange={(e) =>
                            onInputChange &&
                            onInputChange(rowIndex, key, e.target.value)
                          }
                          className="table-input"
                        />
                      </td>
                    );
                  }

                  // if (key === "image") {
                  //   return (
                  //     <td key={colIndex} className="table-cell">
                  //       <FileUpload
                  //         name={`file_${rowIndex}`}
                  //         multiple={false}
                  //         onChange={(file) => onFileUpload(rowIndex, file)}
                  //       />
                  //     </td>
                  //   );
                  // }
                  if (customCellRenderer[key]) {
                    return (
                      <td key={colIndex} className="table-cell">
                        {customCellRenderer[key](row[key], row, rowIndex)}
                      </td>
                    );
                  }
                  // ✅ Default Table Cell Rendering
                  return (
                    <td key={colIndex} className="table-cell" style={columnStyles?.[header]}>
                      {row[key] !== undefined && row[key] !== null
                        ? row[key]
                        : "-"}
                    </td>
                  );
                })}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={headers.length} className="no-data">
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
