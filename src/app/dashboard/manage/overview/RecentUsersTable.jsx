"use client";

import DataTable from "@/components/shared/Table/DataTable";
import { userColumns } from "../users/columns";

export function RecentUsersTable({ data }) {
  return (
    <DataTable
      columns={userColumns}
      data={data}
      enablePagination={false}
      enableViewOptions={false}
    />
  );
}
