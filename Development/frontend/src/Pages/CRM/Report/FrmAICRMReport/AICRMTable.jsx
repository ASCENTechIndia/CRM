import React from "react";
import "./aicrmTable.css";

const AICRMTable = ({
    columns = [], // [{ key: "name", label: "Name" }]
    data = [],
    loading = false,
}) => {
    return (
        <div className="custom-table-wrapper">
            <table className="custom-table">
                <thead>
                    <tr>
                        {columns.map((col) => (
                            <th key={col.key}>{col.label}</th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan={columns.length} className="text-center">
                                Loading...
                            </td>
                        </tr>
                    ) : data.length === 0 ? (
                        <tr>
                            <td colSpan={columns.length} className="text-center">
                                No data available
                            </td>
                        </tr>
                    ) : (
                        data.map((row, index) => (
                            <tr key={index}>
                                {columns.map((col) => (
                                    <td
                                        key={col.key}
                                        style={col.cellStyle ? col.cellStyle(row[col.key], row) : {}}
                                    >
                                        {col.render ? col.render(row[col.key], row) : row[col.key]}
                                    </td>
                                ))}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default AICRMTable;