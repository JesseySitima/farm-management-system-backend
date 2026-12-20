export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "Farm Management API",
    version: "1.0.0",
    description: "API documentation for the Farm Management System",
  },
  servers: [
    {
      url: "http://localhost:5000",
      description: "Local development server",
    },
  ],
  paths: {
    "/api/auth/register": {
      post: {
        tags: ["Authentication"],
        summary: "Register a new user",
        description: "Creates a new user account.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["first_name", "last_name", "email", "password"],
                properties: {
                  first_name: {
                    type: "string",
                    example: "John",
                  },
                  last_name: {
                    type: "string",
                    example: "Banda",
                  },
                  email: {
                    type: "string",
                    format: "email",
                    example: "farmowner@example.com",
                  },
                  phone: {
                    type: "string",
                    example: "+265991234567",
                  },
                  password: {
                    type: "string",
                    format: "password",
                    example: "1234567890",
                  },
                  role_id: {
                    type: "string",
                    format: "uuid",
                    description: "Optional. Defaults to Farm Worker.",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "User registered successfully",
          },
          "400": {
            description: "Invalid input or registration failed",
          },
        },
      },
    },

    "/api/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Login user",
        description: "Authenticates a user and returns a JWT access token.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: {
                    type: "string",
                    format: "email",
                    example: "farmowner@example.com",
                  },
                  password: {
                    type: "string",
                    format: "password",
                    example: "1234567890",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Login successful. Returns JWT and user details.",
          },
          "401": {
            description: "Invalid credentials or inactive account.",
          },
        },
      },
    },

    "/api/auth/me": {
      get: {
        tags: ["Authentication"],
        summary: "Get authenticated user",
        description: "Returns the profile of the currently authenticated user.",
        security: [
          {
            bearerAuth: [],
          },
        ],
        responses: {
          200: {
            description: "User retrieved successfully",
          },
          401: {
            description: "Authentication token is missing, invalid, or expired",
          },
          404: {
            description: "User not found or inactive",
          },
        },
      },
    },
    "/api/roles": {
      get: {
        tags: ["Roles"],
        summary: "Get all active roles",
        description: "Retrieves all active user roles available in the system.",
        responses: {
          "200": {
            description: "Roles retrieved successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: {
                      type: "boolean",
                      example: true,
                    },
                    message: {
                      type: "string",
                      example: "Roles retrieved successfully",
                    },
                    data: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          id: {
                            type: "string",
                            format: "uuid",
                          },
                          name: {
                            type: "string",
                            example: "Farm Manager",
                          },
                          description: {
                            type: "string",
                            nullable: true,
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          "500": {
            description: "Failed to retrieve roles",
          },
        },
      },
    },

    "/api/users": {
      get: {
        tags: ["Users"],
        summary: "Get all users",
        description:
          "Retrieves users with pagination. Only System Administrators can access this endpoint.",
        security: [
          {
            bearerAuth: [],
          },
        ],
        parameters: [
          {
            name: "page",
            in: "query",
            required: false,
            schema: {
              type: "integer",
              default: 1,
              minimum: 1,
            },
            description: "Page number",
          },
          {
            name: "limit",
            in: "query",
            required: false,
            schema: {
              type: "integer",
              default: 10,
              minimum: 1,
              maximum: 100,
            },
            description: "Number of users per page",
          },
        ],
        responses: {
          "200": {
            description: "Users retrieved successfully",
          },
          "401": {
            description: "Authentication required",
          },
          "403": {
            description: "Insufficient permissions",
          },
          "500": {
            description: "Failed to retrieve users",
          },
        },
      },
    },

    "/api/farms": {
      get: {
        summary: "Get all farms",
        description: "Retrieve all registered farms",
        tags: ["Farms"],
        responses: {
          "200": {
            description: "Farms retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve farms",
          },
        },
      },

      post: {
        summary: "Create a farm",
        description: "Register a new farm",
        tags: ["Farms"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "farm_code", "location"],
                properties: {
                  name: { type: "string", example: "Green Valley Farm" },
                  farm_code: { type: "string", example: "FARM-001" },
                  description: {
                    type: "string",
                    example: "Mixed livestock farm",
                  },
                  location: { type: "string", example: "Chigumula" },
                  district: { type: "string", example: "Blantyre" },
                  region: { type: "string", example: "Southern Region" },
                  size: { type: "number", example: 25 },
                  size_unit: { type: "string", example: "hectares" },
                  contact_person: { type: "string", example: "John Banda" },
                  phone: { type: "string", example: "+265991234567" },
                  email: { type: "string", example: "farm@example.com" },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Farm created successfully",
          },
          "500": {
            description: "Failed to create farm",
          },
        },
      },
    },

    "/api/farms/{id}": {
      get: {
        summary: "Get farm by ID",
        description: "Retrieve a single farm using its ID",
        tags: ["Farms"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "ac78f413-0eab-45b0-80fe-a3b22da89717",
          },
        ],
        responses: {
          "200": {
            description: "Farm retrieved successfully",
          },
          "404": {
            description: "Farm not found",
          },
        },
      },

      put: {
        summary: "Update a farm",
        description: "Update an existing farm's information",
        tags: ["Farms"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", example: "Green Valley Farm" },
                  farm_code: { type: "string", example: "FARM-001" },
                  description: {
                    type: "string",
                    example: "Updated mixed livestock farm",
                  },
                  location: { type: "string", example: "Chigumula" },
                  district: { type: "string", example: "Blantyre" },
                  region: { type: "string", example: "Southern Region" },
                  size: { type: "number", example: 30 },
                  size_unit: { type: "string", example: "hectares" },
                  contact_person: { type: "string", example: "John Banda" },
                  phone: { type: "string", example: "+265991234567" },
                  email: { type: "string", example: "farm@example.com" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Farm updated successfully",
          },
          "500": {
            description: "Failed to update farm",
          },
        },
      },

      delete: {
        summary: "Deactivate a farm",
        description:
          "Soft delete a farm by setting is_active to false. Farm records are retained.",
        tags: ["Farms"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        responses: {
          "200": {
            description: "Farm deactivated successfully",
          },
          "500": {
            description: "Failed to deactivate farm",
          },
        },
      },
    },

    // EMPLOYEE API ENDPOINTS

    "/api/employees": {
      get: {
        summary: "Get all employees",
        description:
          "Retrieve employees filtered by employment status, with optional search by name, employee number, phone or email. Defaults to active employees.",
        tags: ["Employees"],
        parameters: [
          {
            name: "status",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: ["active", "on_leave", "suspended", "terminated", "all"],
              default: "active",
            },
            example: "active",
          },
          {
            name: "search",
            in: "query",
            required: false,
            schema: {
              type: "string",
            },
            example: "John",
          },
        ],
        responses: {
          "200": {
            description: "Employees retrieved successfully",
          },
          "400": {
            description: "Invalid employee status or search parameter",
          },
          "500": {
            description: "Failed to retrieve employees",
          },
        },
      },

      post: {
        summary: "Create an employee",
        description:
          "Register a new employee. The employee number is generated automatically. A system user account is optional.",
        tags: ["Employees"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["first_name", "last_name", "hire_date"],
                properties: {
                  first_name: {
                    type: "string",
                    example: "John",
                  },
                  last_name: {
                    type: "string",
                    example: "Banda",
                  },
                  gender: {
                    type: "string",
                    nullable: true,
                    example: "Male",
                  },
                  date_of_birth: {
                    type: "string",
                    format: "date",
                    nullable: true,
                    example: "1990-05-15",
                  },
                  phone: {
                    type: "string",
                    nullable: true,
                    example: "+265991234567",
                  },
                  email: {
                    type: "string",
                    format: "email",
                    nullable: true,
                    example: "john@example.com",
                  },
                  address: {
                    type: "string",
                    nullable: true,
                    example: "Blantyre, Malawi",
                  },
                  national_id: {
                    type: "string",
                    nullable: true,
                    example: "MW123456789",
                  },
                  department: {
                    type: "string",
                    nullable: true,
                    example: "Livestock Management",
                  },
                  job_title: {
                    type: "string",
                    nullable: true,
                    example: "Farm Supervisor",
                  },
                  employment_type: {
                    type: "string",
                    enum: ["permanent", "contract", "casual", "temporary"],
                    default: "permanent",
                    example: "permanent",
                  },
                  employment_status: {
                    type: "string",
                    enum: ["active", "on_leave", "suspended", "terminated"],
                    default: "active",
                    example: "active",
                  },
                  hire_date: {
                    type: "string",
                    format: "date",
                    example: "2026-01-15",
                  },
                  termination_date: {
                    type: "string",
                    format: "date",
                    nullable: true,
                    example: null,
                  },
                  basic_salary: {
                    type: "number",
                    nullable: true,
                    example: 250000,
                  },
                  salary_currency: {
                    type: "string",
                    default: "MWK",
                    example: "MWK",
                  },
                  user_id: {
                    type: "string",
                    format: "uuid",
                    nullable: true,
                    description: "Optional existing system user account ID",
                  },
                  notes: {
                    type: "string",
                    nullable: true,
                    example: "Experienced in livestock management",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Employee created successfully",
          },
          "500": {
            description: "Failed to create employee",
          },
        },
      },
    },

    "/api/employees/{id}": {
      get: {
        summary: "Get employee by ID",
        description:
          "Retrieve an employee's details, including assigned farms and shops.",
        tags: ["Employees"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "ac78f413-0eab-45b0-80fe-a3b22da89717",
          },
        ],
        responses: {
          "200": {
            description: "Employee retrieved successfully",
          },
          "404": {
            description: "Employee not found",
          },
        },
      },

      put: {
        summary: "Update an employee",
        description:
          "Update an existing employee's personal, employment and account-linking information.",
        tags: ["Employees"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  first_name: {
                    type: "string",
                    example: "John",
                  },
                  last_name: {
                    type: "string",
                    example: "Banda",
                  },
                  gender: {
                    type: "string",
                    nullable: true,
                    example: "Male",
                  },
                  date_of_birth: {
                    type: "string",
                    format: "date",
                    nullable: true,
                  },
                  phone: {
                    type: "string",
                    nullable: true,
                  },
                  email: {
                    type: "string",
                    format: "email",
                    nullable: true,
                  },
                  address: {
                    type: "string",
                    nullable: true,
                  },
                  national_id: {
                    type: "string",
                    nullable: true,
                  },
                  department: {
                    type: "string",
                    nullable: true,
                  },
                  job_title: {
                    type: "string",
                    nullable: true,
                  },
                  employment_type: {
                    type: "string",
                    enum: ["permanent", "contract", "casual", "temporary"],
                  },
                  employment_status: {
                    type: "string",
                    enum: ["active", "on_leave", "suspended", "terminated"],
                  },
                  hire_date: {
                    type: "string",
                    format: "date",
                  },
                  termination_date: {
                    type: "string",
                    format: "date",
                    nullable: true,
                  },
                  basic_salary: {
                    type: "number",
                    nullable: true,
                  },
                  salary_currency: {
                    type: "string",
                    example: "MWK",
                  },
                  user_id: {
                    type: "string",
                    format: "uuid",
                    nullable: true,
                  },
                  notes: {
                    type: "string",
                    nullable: true,
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Employee updated successfully",
          },
          "500": {
            description: "Failed to update employee",
          },
        },
      },
    },

    "/api/employees/{id}/farms": {
      post: {
        summary: "Assign employee to a farm",
        description: "Assign an employee to an existing farm.",
        tags: ["Employees"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["farm_id"],
                properties: {
                  farm_id: {
                    type: "string",
                    format: "uuid",
                    example: "ac78f413-0eab-45b0-80fe-a3b22da89717",
                  },
                  assigned_by: {
                    type: "string",
                    format: "uuid",
                    nullable: true,
                    description: "ID of the user making the assignment",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Employee assigned to farm successfully",
          },
          "400": {
            description: "Farm ID is required",
          },
          "500": {
            description: "Failed to assign employee to farm",
          },
        },
      },
    },

    "/api/employees/{id}/farms/{farmId}": {
      delete: {
        summary: "Remove employee from a farm",
        description: "Remove an employee's assignment to a specific farm.",
        tags: ["Employees"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            description: "Employee ID",
          },
          {
            name: "farmId",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            description: "Farm ID",
          },
        ],
        responses: {
          "200": {
            description: "Employee removed from farm successfully",
          },
          "500": {
            description: "Failed to remove employee from farm",
          },
        },
      },
    },

    "/api/employees/{id}/shops": {
      post: {
        summary: "Assign employee to a shop",
        description: "Assign an employee to an existing shop.",
        tags: ["Employees"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["shop_id"],
                properties: {
                  shop_id: {
                    type: "string",
                    format: "uuid",
                    example: "ac78f413-0eab-45b0-80fe-a3b22da89717",
                  },
                  assigned_by: {
                    type: "string",
                    format: "uuid",
                    nullable: true,
                    description: "ID of the user making the assignment",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Employee assigned to shop successfully",
          },
          "400": {
            description: "Shop ID is required",
          },
          "500": {
            description: "Failed to assign employee to shop",
          },
        },
      },
    },

    "/api/employees/{id}/shops/{shopId}": {
      delete: {
        summary: "Remove employee from a shop",
        description: "Remove an employee's assignment to a specific shop.",
        tags: ["Employees"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            description: "Employee ID",
          },
          {
            name: "shopId",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            description: "Shop ID",
          },
        ],
        responses: {
          "200": {
            description: "Employee removed from shop successfully",
          },
          "500": {
            description: "Failed to remove employee from shop",
          },
        },
      },
    },

    // EMPLOYEE CASH ADVANCES API ENDPOINTS

    "/api/employee-cash-advances": {
      get: {
        summary: "Get all employee cash advances",
        description:
          "Retrieve employee cash advances. Supports optional filtering by employee ID and category.",
        tags: ["Employee Cash Advances"],
        parameters: [
          {
            name: "employee_id",
            in: "query",
            required: false,
            schema: {
              type: "string",
              format: "uuid",
            },
            description: "Filter advances by employee ID",
          },
          {
            name: "category",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: [
                "cash_advance",
                "farm_products",
                "damaged_products",
                "other",
              ],
            },
            description: "Filter advances by category",
          },
        ],
        responses: {
          "200": {
            description: "Employee cash advances retrieved successfully",
          },
          "400": {
            description: "Invalid employee cash advance category",
          },
          "500": {
            description: "Failed to retrieve employee cash advances",
          },
        },
      },

      post: {
        summary: "Record an employee cash advance",
        description:
          "Record a new cash advance or other amount owed by an employee.",
        tags: ["Employee Cash Advances"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["employee_id", "amount", "category"],
                properties: {
                  employee_id: {
                    type: "string",
                    format: "uuid",
                    example: "ac78f413-0eab-45b0-80fe-a3b22da89717",
                  },
                  amount: {
                    type: "number",
                    minimum: 0.01,
                    example: 50000,
                  },
                  category: {
                    type: "string",
                    enum: [
                      "cash_advance",
                      "farm_products",
                      "damaged_products",
                      "other",
                    ],
                    example: "cash_advance",
                  },
                  reason: {
                    type: "string",
                    nullable: true,
                    example: "Employee requested a personal cash advance",
                  },
                  advance_date: {
                    type: "string",
                    format: "date",
                    example: "2026-12-08",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Employee cash advance recorded successfully",
          },
          "400": {
            description: "Invalid or missing advance information",
          },
          "401": {
            description: "Authentication required",
          },
          "500": {
            description: "Failed to record employee cash advance",
          },
        },
      },
    },

    "/api/employee-cash-advances/summary": {
      get: {
        summary: "Get employee cash advance summary",
        description:
          "Retrieve total advances, total records, number of employees with advances and individual employee totals.",
        tags: ["Employee Cash Advances"],
        responses: {
          "200": {
            description: "Employee cash advance summary retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve employee cash advance summary",
          },
        },
      },
    },

    "/api/employee-cash-advances/{id}": {
      get: {
        summary: "Get employee cash advance by ID",
        description: "Retrieve a specific employee cash advance record.",
        tags: ["Employee Cash Advances"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        responses: {
          "200": {
            description: "Employee cash advance retrieved successfully",
          },
          "404": {
            description: "Employee cash advance not found",
          },
        },
      },

      put: {
        summary: "Update an employee cash advance",
        description:
          "Update the amount, category, reason or date of an existing employee cash advance.",
        tags: ["Employee Cash Advances"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  amount: {
                    type: "number",
                    minimum: 0.01,
                    example: 60000,
                  },
                  category: {
                    type: "string",
                    enum: [
                      "cash_advance",
                      "farm_products",
                      "damaged_products",
                      "other",
                    ],
                  },
                  reason: {
                    type: "string",
                    nullable: true,
                    example: "Updated advance description",
                  },
                  advance_date: {
                    type: "string",
                    format: "date",
                    example: "2026-12-08",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Employee cash advance updated successfully",
          },
          "400": {
            description: "Invalid advance information",
          },
          "500": {
            description: "Failed to update employee cash advance",
          },
        },
      },

      delete: {
        summary: "Delete an employee cash advance",
        description: "Permanently delete an employee cash advance record.",
        tags: ["Employee Cash Advances"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        responses: {
          "200": {
            description: "Employee cash advance deleted successfully",
          },
          "500": {
            description: "Failed to delete employee cash advance",
          },
        },
      },
    },

    //species api endpoints
    "/api/species": {
      get: {
        tags: ["Species"],
        summary: "Get all species",
        description: "Retrieve all registered livestock species",
        responses: {
          "200": {
            description: "Species retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve species",
          },
        },
      },

      post: {
        tags: ["Species"],
        summary: "Create a species",
        description: "Add a livestock species and define its management type",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "code", "management_type"],
                properties: {
                  name: {
                    type: "string",
                    example: "Chicken",
                  },
                  code: {
                    type: "string",
                    example: "CHK",
                  },
                  management_type: {
                    type: "string",
                    enum: ["individual", "flock"],
                    example: "flock",
                  },
                  description: {
                    type: "string",
                    example: "Domestic poultry",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Species created successfully",
          },
          "500": {
            description: "Failed to create species",
          },
        },
      },
    },
    // GET, UPDATE AND DELETE SPECIES BY ID
    "/api/species/{id}": {
      get: {
        tags: ["Species"],
        summary: "Get species by ID",
        description: "Retrieve a specific livestock species using its ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
        ],
        responses: {
          "200": {
            description: "Species retrieved successfully",
          },
          "404": {
            description: "Species not found",
          },
          "500": {
            description: "Failed to retrieve species",
          },
        },
      },

      put: {
        tags: ["Species"],
        summary: "Update species",
        description: "Update an existing livestock species",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: {
                    type: "string",
                    example: "Improved Chicken",
                  },
                  code: {
                    type: "string",
                    example: "CHK",
                  },
                  management_type: {
                    type: "string",
                    enum: ["individual", "flock"],
                    example: "flock",
                  },
                  description: {
                    type: "string",
                    example: "Improved domestic poultry",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Species updated successfully",
          },
          "404": {
            description: "Species not found",
          },
          "500": {
            description: "Failed to update species",
          },
        },
      },

      delete: {
        tags: ["Species"],
        summary: "Delete species",
        description: "Delete a livestock species using its ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
        ],
        responses: {
          "200": {
            description: "Species deleted successfully",
          },
          "404": {
            description: "Species not found",
          },
          "500": {
            description: "Failed to delete species",
          },
        },
      },
    },

    // LIVESTOCK ENDPOINTS
    "/api/livestock": {
      get: {
        summary: "Get all livestock",
        description:
          "Retrieve all registered livestock across farms, including species details",
        tags: ["Livestock"],
        responses: {
          "200": {
            description: "Livestock retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve livestock",
          },
        },
      },

      post: {
        summary: "Register livestock",
        description: "Register a new individual animal under a farm",
        tags: ["Livestock"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["farm_id", "species_id", "animal_code"],
                properties: {
                  farm_id: {
                    type: "string",
                    format: "uuid",
                    example: "YOUR-FARM-UUID",
                  },
                  species_id: {
                    type: "string",
                    format: "uuid",
                    example: "YOUR-GOAT-SPECIES-UUID",
                  },
                  animal_code: {
                    type: "string",
                    example: "GOAT-001",
                  },
                  breed: {
                    type: "string",
                    example: "Boer",
                  },
                  sex: {
                    type: "string",
                    enum: ["male", "female", "unknown"],
                    example: "female",
                  },
                  date_of_birth: {
                    type: "string",
                    format: "date",
                    example: "2025-05-12",
                  },
                  acquisition_date: {
                    type: "string",
                    format: "date",
                    example: "2025-06-01",
                  },
                  acquisition_type: {
                    type: "string",
                    example: "Purchased",
                  },
                  notes: {
                    type: "string",
                    example: "Healthy young goat",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Livestock registered successfully",
          },
          "500": {
            description: "Failed to register livestock",
          },
        },
      },
    },

    "/api/livestock/{id}": {
      get: {
        summary: "Get livestock by ID",
        description: "Retrieve a single livestock record using its ID",
        tags: ["Livestock"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "YOUR-LIVESTOCK-UUID",
          },
        ],
        responses: {
          "200": {
            description: "Livestock retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve livestock",
          },
        },
      },

      put: {
        summary: "Update livestock",
        description: "Update the details of an existing livestock record",
        tags: ["Livestock"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  farm_id: {
                    type: "string",
                    format: "uuid",
                  },
                  species_id: {
                    type: "string",
                    format: "uuid",
                  },
                  animal_code: {
                    type: "string",
                    example: "GOAT-002",
                  },
                  breed: {
                    type: "string",
                    example: "Boer",
                  },
                  sex: {
                    type: "string",
                    enum: ["male", "female", "unknown"],
                  },
                  date_of_birth: {
                    type: "string",
                    format: "date",
                  },
                  acquisition_date: {
                    type: "string",
                    format: "date",
                  },
                  acquisition_type: {
                    type: "string",
                  },
                  notes: {
                    type: "string",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Livestock updated successfully",
          },
          "500": {
            description: "Failed to update livestock",
          },
        },
      },

      delete: {
        summary: "Delete livestock",
        description: "Permanently delete a livestock record",
        tags: ["Livestock"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        responses: {
          "200": {
            description: "Livestock deleted successfully",
          },
          "500": {
            description: "Failed to delete livestock",
          },
        },
      },
    },

    // LIVESTOCK FLOCKS ENDPOINTS
    "/api/livestock-flocks": {
      get: {
        summary: "Get all livestock flocks",
        description:
          "Retrieve all registered livestock flocks across farms, including species and farm details",
        tags: ["Livestock Flocks"],
        responses: {
          "200": {
            description: "Livestock flocks retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve livestock flocks",
          },
        },
      },

      post: {
        summary: "Register a livestock flock",
        description: "Register a new livestock flock under a farm",
        tags: ["Livestock Flocks"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "farm_id",
                  "species_id",
                  "flock_code",
                  "total_quantity",
                ],
                properties: {
                  farm_id: {
                    type: "string",
                    format: "uuid",
                    example: "YOUR-FARM-UUID",
                  },
                  species_id: {
                    type: "string",
                    format: "uuid",
                    example: "YOUR-CHICKEN-SPECIES-UUID",
                  },
                  flock_code: {
                    type: "string",
                    example: "FLOCK-001",
                  },
                  breed: {
                    type: "string",
                    example: "Sasso",
                  },
                  total_quantity: {
                    type: "integer",
                    example: 200,
                  },
                  male_quantity: {
                    type: "integer",
                    example: 80,
                  },
                  female_quantity: {
                    type: "integer",
                    example: 120,
                  },
                  purpose: {
                    type: "string",
                    example: "Layers",
                  },
                  date_established: {
                    type: "string",
                    format: "date",
                    example: "2025-06-01",
                  },
                  notes: {
                    type: "string",
                    example: "Initial flock of 200 chickens",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Livestock flock registered successfully",
          },
          "500": {
            description: "Failed to register livestock flock",
          },
        },
      },
    },

    "/api/livestock-flocks/{id}": {
      get: {
        summary: "Get livestock flock by ID",
        description: "Retrieve a specific livestock flock using its ID",
        tags: ["Livestock Flocks"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "YOUR-FLOCK-UUID",
          },
        ],
        responses: {
          "200": {
            description: "Livestock flock retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve livestock flock",
          },
        },
      },

      put: {
        summary: "Update livestock flock",
        description: "Update the details of an existing livestock flock",
        tags: ["Livestock Flocks"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  farm_id: {
                    type: "string",
                    format: "uuid",
                  },
                  species_id: {
                    type: "string",
                    format: "uuid",
                  },
                  flock_code: {
                    type: "string",
                    example: "FLOCK-002",
                  },
                  breed: {
                    type: "string",
                    example: "Sasso",
                  },
                  total_quantity: {
                    type: "integer",
                    example: 185,
                  },
                  male_quantity: {
                    type: "integer",
                    example: 75,
                  },
                  female_quantity: {
                    type: "integer",
                    example: 110,
                  },
                  purpose: {
                    type: "string",
                    example: "Layers",
                  },
                  date_established: {
                    type: "string",
                    format: "date",
                  },
                  notes: {
                    type: "string",
                    example: "Updated flock information",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Livestock flock updated successfully",
          },
          "500": {
            description: "Failed to update livestock flock",
          },
        },
      },

      delete: {
        summary: "Delete livestock flock",
        description: "Permanently delete a livestock flock record",
        tags: ["Livestock Flocks"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        responses: {
          "200": {
            description: "Livestock flock deleted successfully",
          },
          "500": {
            description: "Failed to delete livestock flock",
          },
        },
      },
    },

    //inventory categories
    "/api/inventory-categories": {
      get: {
        tags: ["Inventory Categories"],
        summary: "Get all inventory categories",
        description: "Retrieve all registered inventory categories",
        responses: {
          "200": {
            description: "Inventory categories retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve inventory categories",
          },
        },
      },
      post: {
        tags: ["Inventory Categories"],
        summary: "Create an inventory category",
        description: "Register a new inventory category",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: {
                  name: {
                    type: "string",
                    example: "Feeds",
                  },
                  description: {
                    type: "string",
                    example: "All livestock feed and nutritional supplies",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Inventory category created successfully",
          },
          "500": {
            description: "Failed to create inventory category",
          },
        },
      },
    },
    // GET, UPDATE AND DELETE INVENTORY CATEGORY BY ID
    "/api/inventory-categories/{id}": {
      get: {
        tags: ["Inventory Categories"],
        summary: "Get inventory category by ID",
        description: "Retrieve a specific inventory category using its ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
        ],
        responses: {
          "200": {
            description: "Inventory category retrieved successfully",
          },
          "404": {
            description: "Inventory category not found",
          },
          "500": {
            description: "Failed to retrieve inventory category",
          },
        },
      },

      put: {
        tags: ["Inventory Categories"],
        summary: "Update inventory category",
        description:
          "Update an existing inventory category, including its active status",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: {
                    type: "string",
                    example: "Animal Feeds",
                  },
                  description: {
                    type: "string",
                    example: "Livestock feed and nutritional supplies",
                  },
                  is_active: {
                    type: "boolean",
                    example: true,
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Inventory category updated successfully",
          },
          "404": {
            description: "Inventory category not found",
          },
          "500": {
            description: "Failed to update inventory category",
          },
        },
      },

      delete: {
        tags: ["Inventory Categories"],
        summary: "Delete inventory category",
        description: "Delete an inventory category using its ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
        ],
        responses: {
          "200": {
            description: "Inventory category deleted successfully",
          },
          "404": {
            description: "Inventory category not found",
          },
          "500": {
            description: "Failed to delete inventory category",
          },
        },
      },
    },

    // Inventory Items Endpoints
    "/api/inventory-items": {
      get: {
        tags: ["Inventory Items"],
        summary: "Get all inventory items",
        description:
          "Retrieve all registered inventory items with their categories",
        responses: {
          "200": {
            description: "Inventory items retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve inventory items",
          },
        },
      },

      post: {
        tags: ["Inventory Items"],
        summary: "Create an inventory item",
        description:
          "Register a new inventory item. The item code is generated automatically.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "category_id", "unit_of_measure"],
                properties: {
                  name: {
                    type: "string",
                    example: "Layer Mash",
                  },
                  category_id: {
                    type: "string",
                    format: "uuid",
                    example: "YOUR-INVENTORY-CATEGORY-UUID",
                  },
                  unit_of_measure: {
                    type: "string",
                    example: "kg",
                  },
                  minimum_stock_level: {
                    type: "number",
                    example: 50,
                  },
                  description: {
                    type: "string",
                    example: "Commercial layer feed",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Inventory item created successfully",
          },
          "500": {
            description: "Failed to create inventory item",
          },
        },
      },
    },

    "/api/inventory-items/{id}": {
      get: {
        tags: ["Inventory Items"],
        summary: "Get inventory item by ID",
        description:
          "Retrieve a specific inventory item with its category details",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            description: "Inventory item ID",
          },
        ],
        responses: {
          "200": {
            description: "Inventory item retrieved successfully",
          },
          "404": {
            description: "Inventory item not found",
          },
          "500": {
            description: "Failed to retrieve inventory item",
          },
        },
      },

      put: {
        tags: ["Inventory Items"],
        summary: "Update an inventory item",
        description: "Update an existing inventory item's information",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            description: "Inventory item ID",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: {
                    type: "string",
                    example: "Premium Layer Mash",
                  },
                  category_id: {
                    type: "string",
                    format: "uuid",
                    example: "YOUR-INVENTORY-CATEGORY-UUID",
                  },
                  unit_of_measure: {
                    type: "string",
                    example: "kg",
                  },
                  minimum_stock_level: {
                    type: "number",
                    example: 75,
                  },
                  description: {
                    type: "string",
                    example: "Premium commercial layer feed",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Inventory item updated successfully",
          },
          "404": {
            description: "Inventory item not found",
          },
          "500": {
            description: "Failed to update inventory item",
          },
        },
      },

      delete: {
        tags: ["Inventory Items"],
        summary: "Delete an inventory item",
        description: "Delete an existing inventory item",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            description: "Inventory item ID",
          },
        ],
        responses: {
          "200": {
            description: "Inventory item deleted successfully",
          },
          "404": {
            description: "Inventory item not found",
          },
          "500": {
            description: "Failed to delete inventory item",
          },
        },
      },
    },

    //Suppliers Endpoints
    "/api/suppliers": {
      get: {
        tags: ["Suppliers"],
        summary: "Get all suppliers",
        description: "Retrieve all registered suppliers",
        responses: {
          "200": {
            description: "Suppliers retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve suppliers",
          },
        },
      },
      post: {
        tags: ["Suppliers"],
        summary: "Create a supplier",
        description:
          "Register a new supplier. Supplier code is generated automatically.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: {
                  name: {
                    type: "string",
                    example: "Malawi Farm Supplies",
                  },
                  contact_person: {
                    type: "string",
                    example: "John Banda",
                  },
                  phone: {
                    type: "string",
                    example: "+265 991 234 567",
                  },
                  email: {
                    type: "string",
                    format: "email",
                    example: "info@example.com",
                  },
                  address: {
                    type: "string",
                    example: "Blantyre, Malawi",
                  },
                  description: {
                    type: "string",
                    example: "Supplier of animal feeds and veterinary products",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Supplier created successfully",
          },
          "500": {
            description: "Failed to create supplier",
          },
        },
      },
    },
    // GET, UPDATE AND DELETE SUPPLIER BY ID
    "/api/suppliers/{id}": {
      get: {
        tags: ["Suppliers"],
        summary: "Get supplier by ID",
        description: "Retrieve a specific supplier using its ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
        ],
        responses: {
          "200": {
            description: "Supplier retrieved successfully",
          },
          "404": {
            description: "Supplier not found",
          },
          "500": {
            description: "Failed to retrieve supplier",
          },
        },
      },

      put: {
        tags: ["Suppliers"],
        summary: "Update supplier",
        description: "Update an existing supplier's information",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: {
                    type: "string",
                    example: "Malawi Agricultural Supplies",
                  },
                  contact_person: {
                    type: "string",
                    example: "John Banda",
                  },
                  phone: {
                    type: "string",
                    example: "+265 991 234 567",
                  },
                  email: {
                    type: "string",
                    format: "email",
                    example: "info@example.com",
                  },
                  address: {
                    type: "string",
                    example: "Blantyre, Malawi",
                  },
                  description: {
                    type: "string",
                    example: "Supplier of animal feeds and veterinary products",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Supplier updated successfully",
          },
          "404": {
            description: "Supplier not found",
          },
          "500": {
            description: "Failed to update supplier",
          },
        },
      },

      delete: {
        tags: ["Suppliers"],
        summary: "Delete supplier",
        description: "Delete a supplier using its ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
        ],
        responses: {
          "200": {
            description: "Supplier deleted successfully",
          },
          "404": {
            description: "Supplier not found",
          },
          "500": {
            description: "Failed to delete supplier",
          },
        },
      },
    },

    //Stock receipts endpoints

    "/api/stock-receipts": {
      get: {
        tags: ["Stock Receiving"],
        summary: "Get all stock receipts",
        description:
          "Retrieve stock receipts with farm, supplier and received item details",
        responses: {
          "200": {
            description: "Stock receipts retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve stock receipts",
          },
        },
      },
      post: {
        tags: ["Stock Receiving"],
        summary: "Create a stock receipt",
        description:
          "Record stock received from a supplier, including multiple inventory items",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["farm_id", "supplier_id", "items"],
                properties: {
                  farm_id: {
                    type: "string",
                    format: "uuid",
                    example: "YOUR-FARM-UUID",
                  },
                  supplier_id: {
                    type: "string",
                    format: "uuid",
                    example: "YOUR-SUPPLIER-UUID",
                  },
                  received_date: {
                    type: "string",
                    format: "date",
                    example: "2026-11-27",
                  },
                  supplier_reference: {
                    type: "string",
                    example: "INV-2026-001",
                  },
                  notes: {
                    type: "string",
                    example: "Monthly poultry feed delivery",
                  },
                  items: {
                    type: "array",
                    minItems: 1,
                    items: {
                      type: "object",
                      required: ["inventory_item_id", "quantity"],
                      properties: {
                        inventory_item_id: {
                          type: "string",
                          format: "uuid",
                          example: "YOUR-INVENTORY-ITEM-UUID",
                        },
                        quantity: {
                          type: "number",
                          example: 200,
                        },
                        unit_cost: {
                          type: "number",
                          example: 1500,
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Stock receipt created successfully",
          },
          "500": {
            description: "Failed to create stock receipt",
          },
        },
      },
    },

    "/api/stock-movements": {
      get: {
        tags: ["Stock Movements"],
        summary: "Get stock movement history",
        description:
          "Retrieve stock movements with farm and inventory item details",
        responses: {
          "200": {
            description: "Stock movements retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve stock movements",
          },
        },
      },
    },

    "/api/stock-movements/balances": {
      get: {
        tags: ["Stock Movements"],
        summary: "Get current stock balances",
        description:
          "Retrieve calculated stock balances for each farm and inventory item",
        responses: {
          "200": {
            description: "Stock balances retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve stock balances",
          },
        },
      },
    },

    "/api/stock-movements/issues": {
      post: {
        tags: ["Stock Movements"],
        summary: "Issue stock",
        description:
          "Record stock issued from a farm's inventory. The system checks available stock before processing the issue.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["farm_id", "inventory_item_id", "quantity"],
                properties: {
                  farm_id: {
                    type: "string",
                    format: "uuid",
                    example: "YOUR-FARM-UUID",
                  },
                  inventory_item_id: {
                    type: "string",
                    format: "uuid",
                    example: "YOUR-INVENTORY-ITEM-UUID",
                  },
                  quantity: {
                    type: "number",
                    example: 20,
                  },
                  movement_date: {
                    type: "string",
                    format: "date",
                    example: "2026-11-27",
                  },
                  reference_type: {
                    type: "string",
                    example: "feeding",
                  },
                  reference_id: {
                    type: "string",
                    format: "uuid",
                  },
                  notes: {
                    type: "string",
                    example: "Feed issued to poultry",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Stock issued successfully",
          },
          "400": {
            description: "Insufficient stock",
          },
          "500": {
            description: "Failed to issue stock",
          },
        },
      },
    },
    "/api/stock-movements/adjustments": {
      post: {
        tags: ["Stock Movements"],
        summary: "Create a stock adjustment",
        description:
          "Manually increase or decrease stock to correct inventory balances. A reason is required.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "farm_id",
                  "inventory_item_id",
                  "quantity",
                  "adjustment_direction",
                  "reason",
                ],
                properties: {
                  farm_id: { type: "string", format: "uuid" },
                  inventory_item_id: { type: "string", format: "uuid" },
                  quantity: { type: "number", exclusiveMinimum: 0 },
                  adjustment_direction: {
                    type: "string",
                    enum: ["increase", "decrease"],
                  },
                  reason: { type: "string", minLength: 1 },
                  movement_date: { type: "string", format: "date" },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Stock adjustment created successfully",
          },
          "400": {
            description: "Invalid adjustment or insufficient stock",
          },
          "500": {
            description: "Server error",
          },
        },
      },
    },
    //PRODUCT ENDPOINTS
    "/api/products": {
      get: {
        tags: ["Products"],
        summary: "Get all products",
        description:
          "Retrieve all active and inactive products in the shared product catalogue.",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Products retrieved successfully",
          },
          "500": {
            description: "Server error",
          },
        },
      },
      post: {
        tags: ["Products"],
        summary: "Create a product",
        description: "Add a new product to the shared product catalogue.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "unit_of_measure"],
                properties: {
                  name: { type: "string", example: "Eggs" },
                  unit_of_measure: { type: "string", example: "pieces" },
                  description: {
                    type: "string",
                    example: "Fresh chicken eggs",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Product created successfully",
          },
          "500": {
            description: "Server error",
          },
        },
      },
    },
    // GET, UPDATE AND DELETE PRODUCT BY ID
    "/api/products/{id}": {
      get: {
        tags: ["Products"],
        summary: "Get product by ID",
        description:
          "Retrieve a specific product from the shared product catalogue.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
        ],
        responses: {
          "200": {
            description: "Product retrieved successfully",
          },
          "401": {
            description: "Authentication required",
          },
          "404": {
            description: "Product not found",
          },
          "500": {
            description: "Server error",
          },
        },
      },

      put: {
        tags: ["Products"],
        summary: "Update product",
        description:
          "Update an existing product in the shared product catalogue.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: {
                    type: "string",
                    example: "Premium Chicken Eggs",
                  },
                  unit_of_measure: {
                    type: "string",
                    example: "pieces",
                  },
                  description: {
                    type: "string",
                    example: "Fresh premium chicken eggs",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Product updated successfully",
          },
          "401": {
            description: "Authentication required",
          },
          "404": {
            description: "Product not found",
          },
          "500": {
            description: "Server error",
          },
        },
      },

      delete: {
        tags: ["Products"],
        summary: "Delete product",
        description: "Delete a product from the shared product catalogue.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
        ],
        responses: {
          "200": {
            description: "Product deleted successfully",
          },
          "401": {
            description: "Authentication required",
          },
          "404": {
            description: "Product not found",
          },
          "500": {
            description: "Server error",
          },
        },
      },
    },

    // PRODUCT COLLECTIONS ENDPOINTS
    "/api/product-collections": {
      get: {
        tags: ["Product Collections"],
        summary: "Get product collections",
        description:
          "Retrieve product collection records with associated farm, product and species details.",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Product collections retrieved successfully",
          },
          "500": {
            description: "Server error",
          },
        },
      },

      post: {
        tags: ["Product Collections"],
        summary: "Record a product collection",
        description:
          "Record a product collection for a farm, product and species. The collection is attributed directly to the selected species.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["farm_id", "product_id", "species_id", "quantity"],
                properties: {
                  farm_id: {
                    type: "string",
                    format: "uuid",
                    description: "ID of the farm recording the collection",
                  },
                  product_id: {
                    type: "string",
                    format: "uuid",
                    description: "ID of the collected product",
                  },
                  species_id: {
                    type: "string",
                    format: "uuid",
                    description:
                      "ID of the species responsible for the collection",
                  },
                  collection_date: {
                    type: "string",
                    format: "date",
                    description: "Date the product was collected",
                  },
                  quantity: {
                    type: "number",
                    exclusiveMinimum: 0,
                    description: "Total quantity collected",
                  },
                  rejected_quantity: {
                    type: "number",
                    minimum: 0,
                    default: 0,
                    description: "Quantity rejected from the collection",
                  },
                  quality_grade: {
                    type: "string",
                    example: "Grade A",
                  },
                  notes: {
                    type: "string",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Product collection recorded successfully",
          },
          "400": {
            description:
              "Invalid collection data or referenced records not found",
          },
        },
      },
    },

    //vaccination records
    "/api/vaccination-records": {
      get: {
        tags: ["Vaccination Records"],
        summary: "Get all vaccination records",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Vaccination records retrieved successfully",
          },
          500: {
            description: "Server error",
          },
        },
      },
      post: {
        tags: ["Vaccination Records"],
        summary: "Record a vaccination and deduct vaccine stock",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "farm_id",
                  "inventory_item_id",
                  "animals_vaccinated",
                  "quantity_used",
                ],
                properties: {
                  farm_id: {
                    type: "string",
                    format: "uuid",
                  },
                  inventory_item_id: {
                    type: "string",
                    format: "uuid",
                  },
                  livestock_id: {
                    type: "string",
                    format: "uuid",
                    nullable: true,
                  },
                  livestock_flock_id: {
                    type: "string",
                    format: "uuid",
                    nullable: true,
                  },
                  vaccination_date: {
                    type: "string",
                    format: "date",
                  },
                  animals_vaccinated: {
                    type: "integer",
                    example: 50,
                  },
                  quantity_used: {
                    type: "number",
                    example: 50,
                  },
                  dosage: {
                    type: "string",
                    example: "1 dose per chicken",
                  },
                  administration_method: {
                    type: "string",
                    example: "Drinking water",
                  },
                  batch_number: {
                    type: "string",
                  },
                  expiry_date: {
                    type: "string",
                    format: "date",
                  },
                  administered_by: {
                    type: "string",
                  },
                  next_due_date: {
                    type: "string",
                    format: "date",
                  },
                  notes: {
                    type: "string",
                  },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: "Vaccination recorded and stock deducted successfully",
          },
          400: {
            description: "Invalid data or insufficient vaccine stock",
          },
          500: {
            description: "Server error",
          },
        },
      },
    },
    //shops endpoints
    "/api/shops": {
      get: {
        tags: ["Shops"],
        summary: "Get all shops",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Shops retrieved successfully" },
          500: { description: "Server error" },
        },
      },
      post: {
        tags: ["Shops"],
        summary: "Create a shop",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "location"],
                properties: {
                  name: { type: "string", example: "Blantyre Shop" },
                  description: { type: "string" },
                  location: { type: "string", example: "Blantyre" },
                  district: { type: "string", example: "Blantyre" },
                  region: { type: "string", example: "Southern Region" },
                  contact_person: { type: "string" },
                  phone: { type: "string" },
                  email: { type: "string", format: "email" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Shop created successfully" },
          400: { description: "Invalid shop data" },
        },
      },
    },
    "/api/shops/{id}": {
      get: {
        tags: ["Shops"],
        summary: "Get a shop by ID",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          200: { description: "Shop retrieved successfully" },
          404: { description: "Shop not found" },
        },
      },
      put: {
        tags: ["Shops"],
        summary: "Update a shop",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  description: { type: "string" },
                  location: { type: "string" },
                  district: { type: "string" },
                  region: { type: "string" },
                  contact_person: { type: "string" },
                  phone: { type: "string" },
                  email: { type: "string", format: "email" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Shop updated successfully" },
          400: { description: "Invalid shop data" },
        },
      },
    },
    "/api/shops/{id}/deactivate": {
      patch: {
        tags: ["Shops"],
        summary: "Deactivate a shop",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          200: { description: "Shop deactivated successfully" },
          400: { description: "Failed to deactivate shop" },
        },
      },
    },
    //shop users endpoints
    "/api/shop-users": {
      get: {
        tags: ["Shop Users"],
        summary: "Get all shop-user assignments",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Assignments retrieved successfully" },
          500: { description: "Server error" },
        },
      },
      post: {
        tags: ["Shop Users"],
        summary: "Assign a user to a shop",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["shop_id", "user_id"],
                properties: {
                  shop_id: { type: "string", format: "uuid" },
                  user_id: { type: "string", format: "uuid" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "User assigned successfully" },
          400: { description: "Invalid assignment" },
        },
      },
    },
    "/api/shop-users/shop/{shopId}": {
      get: {
        tags: ["Shop Users"],
        summary: "Get users assigned to a shop",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "shopId",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          200: { description: "Shop users retrieved successfully" },
        },
      },
    },
    "/api/shop-users/user/{userId}": {
      get: {
        tags: ["Shop Users"],
        summary: "Get the shop assigned to a user",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "userId",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          200: { description: "User shop retrieved successfully" },
        },
      },
    },
    "/api/shop-users/{id}": {
      delete: {
        tags: ["Shop Users"],
        summary: "Remove a user from a shop",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          200: { description: "User removed successfully" },
          400: { description: "Failed to remove user" },
        },
      },
    },
    //shop product prices endpoints
    "/api/shop-product-prices": {
      get: {
        tags: ["Shop Product Prices"],
        summary: "Get all shop product prices",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Prices retrieved successfully" },
          500: { description: "Server error" },
        },
      },
      put: {
        tags: ["Shop Product Prices"],
        summary: "Create or update a product price for a shop",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["shop_id", "product_id", "selling_price"],
                properties: {
                  shop_id: { type: "string", format: "uuid" },
                  product_id: { type: "string", format: "uuid" },
                  selling_price: {
                    type: "number",
                    minimum: 0.01,
                    example: 8000,
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Price saved successfully" },
          400: { description: "Invalid price data" },
        },
      },
    },
    "/api/shop-product-prices/shop/{shopId}": {
      get: {
        tags: ["Shop Product Prices"],
        summary: "Get all product prices for a shop",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "shopId",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          200: { description: "Shop prices retrieved successfully" },
          500: { description: "Server error" },
        },
      },
    },

    //product transfers

    "/product-transfers": {
      get: {
        tags: ["Product Transfers"],
        summary: "Get all product transfers",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Product transfers retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve product transfers",
          },
        },
      },
      post: {
        tags: ["Product Transfers"],
        summary: "Create a product transfer draft",
        description:
          "Creates a draft transfer from a farm to a shop. This operation does not deduct stock.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["farm_id", "shop_id", "items"],
                properties: {
                  farm_id: {
                    type: "string",
                    format: "uuid",
                  },
                  shop_id: {
                    type: "string",
                    format: "uuid",
                  },
                  notes: {
                    type: "string",
                  },
                  items: {
                    type: "array",
                    minItems: 1,
                    items: {
                      type: "object",
                      required: ["product_id", "quantity_dispatched"],
                      properties: {
                        product_id: {
                          type: "string",
                          format: "uuid",
                        },
                        quantity_dispatched: {
                          type: "number",
                          exclusiveMinimum: 0,
                        },
                        notes: {
                          type: "string",
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Product transfer created successfully",
          },
          "400": {
            description: "Invalid transfer details",
          },
        },
      },
    },

    "/product-transfers/{id}": {
      get: {
        tags: ["Product Transfers"],
        summary: "Get product transfer by ID",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        responses: {
          "200": {
            description: "Product transfer retrieved successfully",
          },
          "404": {
            description: "Product transfer not found",
          },
        },
      },
    },

    "/product-transfers/{id}/dispatch": {
      post: {
        tags: ["Product Transfers"],
        summary: "Dispatch products from a farm",
        description:
          "Deducts dispatched quantities from farm stock and adds them to stock in transit. The operation is atomic and rejects insufficient stock.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        responses: {
          "200": {
            description: "Product transfer dispatched successfully",
          },
          "400": {
            description: "Dispatch failed",
          },
        },
      },
    },

    "/product-transfers/{id}/receive": {
      post: {
        tags: ["Product Transfers"],
        summary: "Receive products at a shop",
        description:
          "Confirms actual quantities received, adds them to shop stock, removes dispatched quantities from transit, and records discrepancies.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["items"],
                properties: {
                  items: {
                    type: "array",
                    minItems: 1,
                    items: {
                      type: "object",
                      required: ["product_id", "quantity_received"],
                      properties: {
                        product_id: {
                          type: "string",
                          format: "uuid",
                        },
                        quantity_received: {
                          type: "number",
                          minimum: 0,
                        },
                      },
                    },
                  },
                },
              },
              example: {
                items: [
                  {
                    product_id: "00000000-0000-0000-0000-000000000001",
                    quantity_received: 95,
                  },
                ],
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Product transfer received successfully",
          },
          "400": {
            description: "Receiving failed or quantities are invalid",
          },
        },
      },
    },
    //sales endpoints

    "/api/sales": {
      get: {
        tags: ["Sales"],
        summary: "Get all sales",
        description:
          "Retrieves sales transactions with shop, seller and product details.",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Sales retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve sales",
          },
        },
      },

      post: {
        tags: ["Sales"],
        summary: "Process a shop sale",
        description:
          "Processes a fully paid sale, retrieves shop-specific selling prices, checks stock availability and automatically deducts sold quantities from shop stock.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["shop_id", "items", "payment_method"],
                properties: {
                  shop_id: {
                    type: "string",
                    format: "uuid",
                  },
                  payment_method: {
                    type: "string",
                    enum: ["cash", "mobile_money", "bank_transfer", "card"],
                  },
                  discount_amount: {
                    type: "number",
                    minimum: 0,
                    default: 0,
                  },
                  notes: {
                    type: "string",
                  },
                  items: {
                    type: "array",
                    minItems: 1,
                    items: {
                      type: "object",
                      required: ["product_id", "quantity"],
                      properties: {
                        product_id: {
                          type: "string",
                          format: "uuid",
                        },
                        quantity: {
                          type: "number",
                          exclusiveMinimum: 0,
                        },
                      },
                    },
                  },
                },
              },
              example: {
                shop_id: "00000000-0000-0000-0000-000000000001",
                payment_method: "cash",
                discount_amount: 0,
                notes: "Walk-in sale",
                items: [
                  {
                    product_id: "00000000-0000-0000-0000-000000000002",
                    quantity: 5,
                  },
                ],
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Sale completed successfully",
          },
          "400": {
            description: "Invalid sale or insufficient shop stock",
          },
          "401": {
            description: "Authentication required",
          },
        },
      },
    },

    "/api/sales/{id}": {
      get: {
        tags: ["Sales"],
        summary: "Get sale by ID",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        responses: {
          "200": {
            description: "Sale details retrieved successfully",
          },
          "404": {
            description: "Sale not found",
          },
        },
      },
    },

    // SHOP DAILY REPORTS ENDPOINTS

    "/api/shop-daily-reports/open": {
      post: {
        tags: ["Shop Daily Reports"],
        summary: "Open a daily shop report",
        description:
          "Creates a draft daily report for the authenticated Sales Officer's assigned shop. Automatically loads all relevant shop products and calculates opening stock.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["shop_id"],
                properties: {
                  shop_id: {
                    type: "string",
                    format: "uuid",
                  },
                  report_date: {
                    type: "string",
                    format: "date",
                    description:
                      "Report date in YYYY-MM-DD format. Defaults to the current Malawi business date.",
                  },
                },
              },
              example: {
                shop_id: "00000000-0000-0000-0000-000000000001",
                report_date: "2026-12-20",
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Daily report opened successfully",
          },
          "400": {
            description: "Invalid report details",
          },
          "403": {
            description: "Only an assigned Sales Officer can open a report",
          },
          "401": {
            description: "Authentication required",
          },
        },
      },
    },

    "/api/shop-daily-reports": {
      get: {
        tags: ["Shop Daily Reports"],
        summary: "Get daily shop reports",
        description:
          "Retrieves daily shop reports. Farm Owners can view reports across all shops, while Sales Officers can only view reports for their assigned shop.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "shop_id",
            in: "query",
            required: false,
            schema: {
              type: "string",
              format: "uuid",
            },
            description: "Filter reports by shop ID.",
          },
          {
            name: "report_date",
            in: "query",
            required: false,
            schema: {
              type: "string",
              format: "date",
            },
            description: "Filter reports by business date.",
          },
          {
            name: "status",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: ["draft", "submitted"],
            },
          },
        ],
        responses: {
          "200": {
            description: "Daily reports retrieved successfully",
          },
          "403": {
            description: "You are not authorized to view these reports",
          },
        },
      },
    },

    "/api/shop-daily-reports/{id}": {
      get: {
        tags: ["Shop Daily Reports"],
        summary: "Get daily report details",
        description:
          "Retrieves a report with its shop information, complete product inventory, stock movements, sales quantities, prepaid collections, closing counts and expenses. Farm Owners can view reports for all shops.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        responses: {
          "200": {
            description: "Daily report details retrieved successfully",
          },
          "403": {
            description: "You are not authorized to view this report",
          },
          "404": {
            description: "Daily report not found",
          },
        },
      },
    },

    "/api/shop-daily-reports/{id}/refresh": {
      post: {
        tags: ["Shop Daily Reports"],
        summary: "Refresh daily report calculations",
        description:
          "Recalculates opening stock, stock received, POS sales, manual sales, prepaid collections, expected closing stock, revenue and expected cash. Only available while the report is a draft.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        responses: {
          "200": {
            description: "Daily report refreshed successfully",
          },
          "400": {
            description: "Report cannot be refreshed",
          },
          "403": {
            description:
              "Only the assigned Sales Officer can refresh the report",
          },
        },
      },
    },

    "/api/shop-daily-reports/{id}/items/{itemId}/count": {
      patch: {
        tags: ["Shop Daily Reports"],
        summary: "Record actual closing stock",
        description:
          "Records the physical closing stock count for a product. The system calculates the difference between expected and actual closing stock.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
          {
            name: "itemId",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["actual_closing_quantity"],
                properties: {
                  actual_closing_quantity: {
                    type: "number",
                    minimum: 0,
                  },
                  notes: {
                    type: "string",
                  },
                },
              },
              example: {
                actual_closing_quantity: 8,
                notes: "Physical stock counted at closing.",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Closing stock recorded successfully",
          },
          "400": {
            description: "Invalid closing stock quantity",
          },
          "403": {
            description: "You cannot edit this report",
          },
        },
      },
    },

    "/api/shop-daily-reports/{id}/expenses": {
      post: {
        tags: ["Shop Daily Reports"],
        summary: "Record a daily shop expense",
        description:
          "Records an expense or payout made by the shop during the reporting day. Cash expenses are deducted when calculating expected cash.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["expense_description", "amount"],
                properties: {
                  expense_description: {
                    type: "string",
                  },
                  amount: {
                    type: "number",
                    exclusiveMinimum: 0,
                  },
                  recipient_name: {
                    type: "string",
                  },
                  payment_method: {
                    type: "string",
                    enum: ["cash", "mobile_money", "bank_transfer"],
                    default: "cash",
                  },
                  notes: {
                    type: "string",
                  },
                },
              },
              example: {
                expense_description: "Payment to egg supplier",
                amount: 10000,
                recipient_name: "Egg supplier",
                payment_method: "cash",
                notes: "Payment made during the day.",
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Expense recorded successfully",
          },
          "400": {
            description: "Invalid expense details",
          },
          "403": {
            description: "You cannot add expenses to this report",
          },
        },
      },
    },

    "/api/shop-daily-reports/{id}/submit": {
      post: {
        tags: ["Shop Daily Reports"],
        summary: "Submit daily shop report",
        description:
          "Finalizes and submits the daily report. All product closing stock counts must be entered before submission. Records actual cash counted and optionally the cash handed over. Submitted reports become read-only.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["actual_cash_counted"],
                properties: {
                  actual_cash_counted: {
                    type: "number",
                    minimum: 0,
                  },
                  cash_handed_over: {
                    type: "number",
                    minimum: 0,
                    nullable: true,
                  },
                },
              },
              example: {
                actual_cash_counted: 143600,
                cash_handed_over: 143600,
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Daily report submitted successfully",
          },
          "400": {
            description:
              "Missing product closing counts or invalid cash amounts",
          },
          "403": {
            description: "You cannot submit this report",
          },
        },
      },
    },
    //services endpoints

    "/api/services": {
      get: {
        tags: ["Services"],
        summary: "Get all services",
        description:
          "Retrieve active services or include inactive services using the include_inactive query parameter. Services can also be filtered by category.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "include_inactive",
            in: "query",
            required: false,
            schema: { type: "boolean" },
          },
          {
            name: "category_id",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          "200": {
            description: "Services retrieved successfully",
          },
          "500": {
            description: "Failed to retrieve services",
          },
        },
      },
      post: {
        tags: ["Services"],
        summary: "Create a service",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["service_code", "name", "pricing_type"],
                properties: {
                  category_id: {
                    type: "string",
                    format: "uuid",
                    nullable: true,
                  },
                  service_code: { type: "string", example: "SRV-INC-001" },
                  name: { type: "string", example: "Egg Incubation" },
                  description: { type: "string", nullable: true },
                  pricing_type: {
                    type: "string",
                    enum: ["fixed", "per_unit", "per_batch", "both", "custom"],
                    example: "both",
                  },
                  default_price: {
                    type: "number",
                    minimum: 0,
                    example: 0,
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Service created successfully" },
          "400": { description: "Invalid service data" },
        },
      },
    },
    "/api/services/{id}": {
      get: {
        tags: ["Services"],
        summary: "Get service by ID",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          "200": { description: "Service retrieved successfully" },
          "404": { description: "Service not found" },
        },
      },
      patch: {
        tags: ["Services"],
        summary: "Update a service",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  category_id: {
                    type: "string",
                    format: "uuid",
                    nullable: true,
                  },
                  service_code: { type: "string" },
                  name: { type: "string" },
                  description: { type: "string", nullable: true },
                  pricing_type: {
                    type: "string",
                    enum: ["fixed", "per_unit", "per_batch", "both", "custom"],
                  },
                  default_price: { type: "number", minimum: 0 },
                  is_active: { type: "boolean" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Service updated successfully" },
          "400": { description: "Invalid service data" },
        },
      },
    },
    "/api/services/{id}/deactivate": {
      patch: {
        tags: ["Services"],
        summary: "Deactivate a service",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          "200": { description: "Service deactivated successfully" },
          "400": { description: "Failed to deactivate service" },
        },
      },
    },
    "/api/services/{id}/reactivate": {
      patch: {
        tags: ["Services"],
        summary: "Reactivate a service",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          "200": { description: "Service reactivated successfully" },
          "400": { description: "Failed to reactivate service" },
        },
      },
    },

    // SERVICE SALES

    "/api/service-sales": {
      get: {
        tags: ["Service Sales"],
        summary: "Get all service sales",
        description:
          "Retrieve service sales with optional filters for farm, sale status, payment status and date range.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "farm_id",
            in: "query",
            required: false,
            description: "Filter service sales by farm ID.",
            schema: { type: "string", format: "uuid" },
          },
          {
            name: "status",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: ["pending", "completed", "cancelled"],
            },
          },
          {
            name: "payment_status",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: ["unpaid", "partial", "paid"],
            },
          },
          {
            name: "start_date",
            in: "query",
            required: false,
            schema: { type: "string", format: "date" },
          },
          {
            name: "end_date",
            in: "query",
            required: false,
            schema: { type: "string", format: "date" },
          },
        ],
        responses: {
          "200": { description: "Service sales retrieved successfully" },
          "500": { description: "Failed to retrieve service sales" },
        },
      },
      post: {
        tags: ["Service Sales"],
        summary: "Create a service sale",
        description:
          "Create a service sale containing one or more services. The authenticated user is automatically assigned as the salesperson. Payments are recorded separately.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["farm_id", "items"],
                properties: {
                  farm_id: { type: "string", format: "uuid" },
                  customer_name: { type: "string", nullable: true },
                  customer_phone: { type: "string", nullable: true },
                  discount_amount: {
                    type: "number",
                    minimum: 0,
                    default: 0,
                  },
                  notes: { type: "string", nullable: true },
                  items: {
                    type: "array",
                    minItems: 1,
                    items: {
                      type: "object",
                      required: ["service_id", "quantity", "unit_price"],
                      properties: {
                        service_id: {
                          type: "string",
                          format: "uuid",
                        },
                        quantity: {
                          type: "number",
                          exclusiveMinimum: 0,
                        },
                        unit_price: {
                          type: "number",
                          minimum: 0,
                        },
                        notes: { type: "string", nullable: true },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Service sale created successfully" },
          "400": { description: "Invalid service sale data" },
          "401": { description: "Authentication required" },
        },
      },
    },

    "/api/service-sales/{id}": {
      get: {
        tags: ["Service Sales"],
        summary: "Get service sale by ID",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          "200": { description: "Service sale retrieved successfully" },
          "404": { description: "Service sale not found" },
        },
      },
    },

    "/api/service-sales/{id}/cancel": {
      patch: {
        tags: ["Service Sales"],
        summary: "Cancel a service sale",
        description:
          "Cancel an unpaid service sale. Sales with recorded payments cannot be cancelled until refunds are handled.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          "200": { description: "Service sale cancelled successfully" },
          "400": { description: "Unable to cancel service sale" },
        },
      },
    },

    // SERVICE SALE PAYMENTS

    "/api/service-sale-payments": {
      post: {
        tags: ["Service Sale Payments"],
        summary: "Record a service sale payment",
        description:
          "Record a full or partial payment against a service sale. The authenticated user is automatically assigned as the payment receiver. The database trigger updates the sale's paid amount and payment status.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["service_sale_id", "amount", "payment_method"],
                properties: {
                  service_sale_id: {
                    type: "string",
                    format: "uuid",
                  },
                  amount: {
                    type: "number",
                    exclusiveMinimum: 0,
                    example: 50000,
                  },
                  payment_method: {
                    type: "string",
                    enum: ["cash", "mobile_money", "bank_transfer", "card"],
                    example: "cash",
                  },
                  payment_reference: {
                    type: "string",
                    nullable: true,
                  },
                  notes: { type: "string", nullable: true },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Payment recorded successfully" },
          "400": { description: "Invalid payment or insufficient balance" },
          "401": { description: "Authentication required" },
        },
      },
    },

    "/api/service-sale-payments/sale/{serviceSaleId}": {
      get: {
        tags: ["Service Sale Payments"],
        summary: "Get payments for a service sale",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "serviceSaleId",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          "200": { description: "Payments retrieved successfully" },
          "500": { description: "Failed to retrieve payments" },
        },
      },
    },

    "/api/service-sale-payments/{id}": {
      get: {
        tags: ["Service Sale Payments"],
        summary: "Get payment by ID",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          "200": { description: "Payment retrieved successfully" },
          "404": { description: "Payment not found" },
        },
      },
    },

    // FARM OWNER DASHBOARD ENDPOINTS

    "/api/farm-owner-dashboard/summary": {
      get: {
        tags: ["Farm Owner Dashboard"],
        summary: "Get Farm Owner Dashboard Summary",
        description:
          "Returns overall statistics for farms, users, shops, livestock, inventory, products, collections, transfers, vaccinations and sales.",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Dashboard summary retrieved successfully",
          },
          "401": {
            description: "Authentication required",
          },
          "500": {
            description: "Failed to retrieve dashboard summary",
          },
        },
      },
    },

    "/api/farm-owner-dashboard/farms": {
      get: {
        tags: ["Farm Owner Dashboard"],
        summary: "Get Farm Operational Statistics",
        description:
          "Returns operational statistics for every farm, including individual livestock and flock counts broken down by species ID.",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Farm operational statistics retrieved successfully",
          },
          "401": {
            description: "Authentication required",
          },
          "500": {
            description: "Failed to retrieve farm operational statistics",
          },
        },
      },
    },
    //place above
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
};
