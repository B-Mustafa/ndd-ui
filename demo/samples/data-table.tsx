"use client"

import { DataTable, type DataColumn } from "../../registry/ui/data-table"

const projects = [
  { id: "ND-102", project: "Folio Press", type: "Storefront", stage: "In review", hours: 32 },
  { id: "ND-103", project: "Openhouse", type: "Booking", stage: "In progress", hours: 7 },
  { id: "ND-104", project: "Field notes", type: "Editorial", stage: "Delivered", hours: 24 },
  { id: "ND-105", project: "Northline", type: "Brand site", stage: "In progress", hours: 18 },
  { id: "ND-106", project: "Allsorts", type: "Storefront", stage: "In review", hours: 40 },
  { id: "ND-107", project: "Port Studio", type: "Portfolio", stage: "In progress", hours: 13 },
  { id: "ND-108", project: "Editions", type: "Editorial", stage: "Delivered", hours: 45 },
  { id: "ND-109", project: "Kite Club", type: "Booking", stage: "In progress", hours: 26 },
  { id: "ND-110", project: "Formwork", type: "Portfolio", stage: "Delivered", hours: 12 },
  { id: "ND-111", project: "Marble", type: "Storefront", stage: "In progress", hours: 22 },
  { id: "ND-112", project: "Test Kitchen", type: "Editorial", stage: "In review", hours: 6 },
  { id: "ND-113", project: "Offseason", type: "Storefront", stage: "Delivered", hours: 54 },
]

const columns: DataColumn<(typeof projects)[number]>[] = [
  {
    id: "name",
    label: "Project",
    value: (row) => row.project,
    render: (row) => <span style={{ fontWeight: 610 }}>{row.project}</span>,
  },
  { id: "type", label: "Type", value: (row) => row.type },
  {
    id: "stage",
    label: "Status",
    value: (row) => row.stage,
    render: (row) => (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
        <i
          style={{
            background:
              row.stage === "Delivered"
                ? "#28ad7a"
                : row.stage === "In review"
                  ? "#e59832"
                  : "#7798f0",
            width: 7,
            height: 7,
            borderRadius: "50%",
          }}
        />
        {row.stage}
      </span>
    ),
  },
  { id: "hours", label: "Hours", value: (row) => row.hours, align: "end" },
]

export default function Example() {
  return (
    <DataTable
      label="Projects"
      rows={projects}
      columns={columns}
      getRowId={(row) => row.id}
      pageSize={4}
      filterColumn="stage"
      csvFilename="projects.csv"
      style={{ maxWidth: 800 }}
    />
  )
}
