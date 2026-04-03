# PHF UI Web - Next.js Admin Dashboard

A modern, feature-rich admin dashboard built with Next.js 15, TypeScript, Tailwind CSS, and TanStack Table.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm, yarn, or pnpm

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd phf-ui-web

# Install dependencies
npm install

# Start development server
npm run dev
```

## 📁 Project Structure

```
phf-ui-web/
├── src/
│   ├── app/                    # Next.js App Router pages
│   ├── components/             # Reusable UI components
│   │   ├── ui/                # Base UI components (shadcn/ui)
│   │   │   └── table/         # Table-related components
│   │   ├── features/              # Feature-based components
│   │   │   ├── users/            # User management feature
│   │   │   ├── products/         # Product management feature
│   │   │   └── ...
│   │   ├── hooks/                # Custom React hooks
│   │   ├── lib/                  # Utility libraries
│   │   ├── services/             # API services
│   │   ├── store/                # Redux store configuration
│   │   └── types/                # TypeScript type definitions
│   └── types/                # TypeScript type definitions
```

## 🎯 How to Use Tables

This project uses **TanStack Table** with a custom data table implementation that provides advanced features like filtering, sorting, pagination, and export/import functionality.

### 1. Basic Table Implementation

#### Step 1: Define Column Definitions

Create column definitions in your feature's table folder:

```typescript
// src/features/users/components/user-tables/columns.tsx
import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";

export const createColumns = (
  onEdit?: (user: User) => void,
  onDelete?: (user: User) => void
): ColumnDef<User>[] => [
  {
    accessorKey: "id",
    header: "ID",
    cell: ({ row }) => <div>{row.getValue("id")}</div>,
  },
  {
    id: "email",
    accessorKey: "email",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="EMAIL" />
    ),
    cell: ({ cell }) => <div>{cell.getValue()}</div>,
    // Enable filtering for this column
    enableColumnFilter: true,
    meta: {
      label: "Email",
      placeholder: "Search email...",
      variant: "text",
    },
  },
  {
    id: "status",
    accessorKey: "status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="STATUS" />
    ),
    cell: ({ cell }) => {
      const status = cell.getValue();
      return (
        <Badge variant="outline" className="capitalize">
          {status}
        </Badge>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: "Status",
      variant: "multiSelect",
      options: [
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
      ],
    },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <CellAction
        data={row.original}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    ),
  },
];
```

#### Step 2: Create Table Component

Create a reusable table component:

```typescript
// src/features/users/components/user-tables/index.tsx
import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";

interface UserTableParams<TData, TValue> {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
  onAdd?: () => void;
  onEdit?: (user: User) => void;
  onDelete?: (user: User) => void;
}

export function UserTable<TData extends Record<string, any>, TValue>({
  data,
  totalItems,
  columns,
  onAdd,
  onEdit,
  onDelete,
}: UserTableParams<TData, TValue>) {
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const pageCount = pageSize ? Math.ceil(totalItems / pageSize) : 0;

  const { table } = useDataTable({
    data,
    columns,
    pageCount,
    shallow: false,
    debounceMs: 500,
  });

  return (
    <DataTable table={table}>
      <DataTableToolbar
        table={table}
        onAdd={onAdd}
        onAddText="Thêm người dùng"
      />
    </DataTable>
  );
}
```

#### Step 3: Use in Page Component

Implement the table in your page:

```typescript
// src/features/users/components/users-listing.tsx
import { UserTable } from "./user-tables";
import { createColumns } from "./user-tables/columns";

export default function UsersListingPage() {
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));

  // Your API call logic here
  const { data: usersResponse } = useGetUsersQuery(filters);

  const columns = useMemo(() =>
    createColumns(handleEdit, handleDeleteClick),
    [handleEdit, handleDeleteClick]
  );

  return (
    <UserTable
      data={usersResponse?.data || []}
      totalItems={usersResponse?.total || 0}
      columns={columns}
      onAdd={() => setIsCreateModalOpen(true)}
      onEdit={handleEdit}
      onDelete={handleDeleteClick}
    />
  );
}
```

### 2. Table Features

#### Filtering

- **Text Filtering:** Use `variant: "text"` in column meta
- **Multi-Select Filtering:** Use `variant: "multiSelect"` with options
- **Date Filtering:** Use `variant: "date"` or `"dateRange"`
- **Number Filtering:** Use `variant: "number"` or `"range"`

#### Sorting

- Click column headers to sort
- Multi-column sorting supported
- Sort state persists in URL

#### Pagination

- Automatic pagination with configurable page sizes
- Page state persists in URL
- Server-side pagination support

#### Export/Import

```typescript
import { useTableExportImport } from "@/hooks/use-table-export-import";

const { handleExport, handleImport } = useTableExportImport<TData>({
  fileName: "users",
  sheetName: "Users",
  title: "Users Export",
  onImportSuccess: (importedData) => {
    // Handle imported data
  },
  onExportSuccess: () => {
    console.log("Export completed");
  },
});
```

### 3. Column Configuration Options

```typescript
// Column meta configuration
meta: {
  label: "Column Label",           // Display name
  placeholder: "Search...",        // Filter placeholder
  variant: "text",                 // Filter type
  options: [...],                  // Options for select/multiSelect
  icon: SomeIcon,                  // Icon for the column
  enableSorting: true,             // Enable/disable sorting
  enableColumnFilter: true,        // Enable/disable filtering
}
```

## 🧩 Component Organization

### 1. Feature-Based Structure

Organize components by features rather than types:

```
src/features/
├── users/
│   ├── components/
│   │   ├── user-form.tsx
│   │   ├── user-form-modal.tsx
│   │   ├── users-listing.tsx
│   │   ├── users-listing-content.tsx
│   │   └── user-tables/
│   │       ├── index.tsx
│   │       ├── columns.tsx
│   │       ├── cell-action.tsx
│   │       └── options.tsx
│   └── types/
│       └── user.ts
├── products/
│   ├── components/
│   │   ├── product-form.tsx
│   │   ├── product-listing.tsx
│   │   └── product-tables/
│   └── types/
└── ...
```

### 2. Component Naming Conventions

- **Page Components:** `feature-listing.tsx`, `feature-detail.tsx`
- **Form Components:** `feature-form.tsx`, `feature-form-modal.tsx`
- **Table Components:** `feature-tables/index.tsx`, `feature-tables/columns.tsx`
- **Action Components:** `feature-tables/cell-action.tsx`
- **Content Components:** `feature-listing-content.tsx`

### 3. Component Responsibilities

#### Page Components (`feature-listing.tsx`)

- Handle URL query parameters
- Manage API calls and state
- Coordinate between child components
- Handle success/error states

#### Content Components (`feature-listing-content.tsx`)

- Presentational logic
- Layout and styling
- No direct API calls

#### Table Components

- **index.tsx:** Table wrapper with data table hook
- **columns.tsx:** Column definitions and cell renderers
- **cell-action.tsx:** Action buttons for each row
- **options.tsx:** Filter options and constants

### 4. Reusable Components

Place truly reusable components in `src/components/`:

```
src/components/
├── ui/                    # Base UI components (shadcn/ui)
├── layout/               # Layout components
├── modal/                # Modal components
└── examples/             # Example implementations
```

## 🔧 Development Guidelines

### 1. State Management

- Use **Redux Toolkit** for global state
- Use **React Query** for server state
- Use **URL state** for table filters/pagination
- Use **local state** for UI-only state

### 2. API Integration

```typescript
// Create API slice
export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  endpoints: (builder) => ({
    getUsers: builder.query<UserResponse, UserSearchRequest>({
      query: (params) => ({ url: "/users", params }),
    }),
    createUser: builder.mutation<User, UserFormData>({
      query: (data) => ({ url: "/users", method: "POST", body: data }),
    }),
  }),
});
```

### 3. Type Safety

- Define types in `src/types/`
- Use TypeScript strictly
- Create request/response types for APIs
- Use generic types for reusable components

### 4. Styling

- Use **Tailwind CSS** for styling
- Follow the design system in `src/components/ui/`
- Use CSS variables for theming
- Maintain dark mode support

## 🚀 Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production
npm run start           # Start production server

# Code Quality
npm run lint            # Run ESLint
npm run lint:fix        # Fix ESLint issues
npm run format          # Format code with Prettier
npm run check           # Run lint and format check

# Combined
npm run fb              # Format, lint, and build
```

## 📦 Key Dependencies

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **TanStack Table** - Table functionality
- **Redux Toolkit** - State management
- **React Hook Form** - Form handling
- **Zod** - Schema validation
- **Radix UI** - Accessible components
- **Lucide React** - Icons

## 🎨 UI Components

This project uses **shadcn/ui** components. All base components are in `src/components/ui/` and can be customized as needed.

## 🔐 Authentication

The project includes authentication features:

- Sign in/up pages
- Password reset
- Account activation
- Role-based access control

## 📊 Data Management

- **Excel Export/Import** - Built-in functionality
- **Real-time Updates** - WebSocket support
- **Caching** - React Query caching
- **Optimistic Updates** - Immediate UI feedback

## 🐛 Troubleshooting

### Common Issues

1. **Table not rendering:** Check if `pageSize` is initialized
2. **Filters not working:** Ensure `enableColumnFilter: true` is set
3. **Sorting issues:** Verify column `id` is defined
4. **Export/Import errors:** Check file permissions and format

### Debug Tips

- Use React DevTools for component inspection
- Check Network tab for API calls
- Monitor URL parameters for state changes
- Use console logs in table hooks

---

For more detailed information, check the individual component files and the project's TypeScript definitions.
